<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getQuizForBuilding, allSealCatalog } from '../../data/buildingQuizzes'
import { useStamps } from '../../composables/useStamps'
import CinnabarSeal from './CinnabarSeal.vue'

const props = defineProps({
  building: {
    type: Object,
    required: true
  }
})

const router = useRouter()
const {
  totalCount,
  collectedCount,
  ensureLoaded,
  getStampByBuildingId,
  earnStamp,
  openPassport
} = useStamps()

const quiz = computed(() => getQuizForBuilding(props.building?.id))
const existingStamp = computed(() => getStampByBuildingId(props.building?.id))

// 答题状态
const stepIndex = ref(0)
const selectedOption = ref(null)
const answeredCorrectCount = ref(0)
const quizActive = ref(true)
const claiming = ref(false)
const justEarned = ref(false)
const savedToMySQL = ref(null)

const currentQuestion = computed(() =>
  quiz.value ? quiz.value.questions[stepIndex.value] : null
)

const isAnswered = computed(() => selectedOption.value !== null)
const isCurrentCorrect = computed(
  () =>
    isAnswered.value &&
    currentQuestion.value &&
    selectedOption.value === currentQuestion.value.answerIndex
)

const isLastQuestion = computed(
  () => quiz.value && stepIndex.value === quiz.value.questions.length - 1
)

// 推荐下一座尚未集章的古建筑
const nextUncollected = computed(() =>
  allSealCatalog.find(
    (item) =>
      item.buildingId !== props.building?.id &&
      !getStampByBuildingId(item.buildingId)
  )
)

function resetQuizState(forcePlay = false) {
  stepIndex.value = 0
  selectedOption.value = null
  answeredCorrectCount.value = 0
  justEarned.value = false
  savedToMySQL.value = null
  quizActive.value = forcePlay || !existingStamp.value
}

function chooseOption(optionIdx) {
  if (isAnswered.value) return
  selectedOption.value = optionIdx
  if (currentQuestion.value && optionIdx === currentQuestion.value.answerIndex) {
    answeredCorrectCount.value += 1
  }
}

function retryCurrentQuestion() {
  selectedOption.value = null
}

async function handleNextOrFinish() {
  if (!quiz.value) return

  if (!isLastQuestion.value) {
    stepIndex.value += 1
    selectedOption.value = null
    return
  }

  // 全部答对 → 调用 Django API 盖章并存入 MySQL stamps 表
  claiming.value = true
  try {
    const res = await earnStamp({
      buildingId: props.building.id,
      buildingName: props.building.name,
      sealTitle: quiz.value.sealText,
      score: quiz.value.questions.length,
      totalQuestions: quiz.value.questions.length
    })
    savedToMySQL.value = res.persistedToDb
    justEarned.value = true
    quizActive.value = false
  } finally {
    claiming.value = false
  }
}

function goToBuilding(buildingId) {
  router.push({ name: 'building-detail', params: { id: buildingId } })
}

onMounted(async () => {
  await ensureLoaded()
  resetQuizState(false)
})

watch(
  () => props.building?.id,
  async () => {
    await ensureLoaded()
    resetQuizState(false)
  }
)
</script>

<template>
  <div v-if="quiz" class="quiz-stamp-card">
    <!-- 顶部通识游学横栏 -->
    <div class="quiz-header">
      <div class="quiz-title-group">
        <span class="quiz-eyebrow">一建一题 · 通识游学打卡</span>
        <h3>答题集朱砂印章 · {{ quiz.sealText }}</h3>
      </div>

      <div class="quiz-progress-box">
        <span class="progress-pill">
          已集印章 <strong>{{ collectedCount }}</strong> / {{ totalCount }}
        </span>
        <button type="button" class="passport-link-btn" @click="openPassport">
          查看游学印谱 →
        </button>
      </div>
    </div>

    <!-- 状态 A：已获得印章（展示朱砂落印效果 + 入库状态 + 下一站引导） -->
    <div v-if="!quizActive && existingStamp" class="stamped-panel">
      <div class="seal-showcase">
        <CinnabarSeal
          :text="existingStamp.sealTitle || quiz.sealText"
          :size="104"
          :animate="justEarned"
        />
      </div>

      <div class="stamped-info">
        <div class="stamped-badges">
          <span class="done-badge">✓ 本站打卡已通关</span>
          <span v-if="savedToMySQL === true" class="db-badge">
            已持久化写入 MySQL · stamps 表
          </span>
          <span v-else-if="savedToMySQL === false" class="db-badge is-local">
            本地暂存（启动 Django 并运行 migrate 后同步至 MySQL）
          </span>
        </div>

        <h4>
          恭喜收录「{{ existingStamp.sealTitle || quiz.sealText }}」朱砂印
        </h4>
        <p class="stamped-meta">
          {{ quiz.sealSub }} · 盖章时间：{{ existingStamp.earnedAt }}
        </p>

        <div class="stamped-actions">
          <button type="button" class="btn-primary" @click="openPassport">
            展阅我的游学印谱（{{ collectedCount }}/{{ totalCount }}）
          </button>

          <button
            v-if="nextUncollected"
            type="button"
            class="btn-secondary"
            @click="goToBuilding(nextUncollected.buildingId)"
          >
            前往下一站：{{ nextUncollected.buildingName }} →
          </button>

          <button
            type="button"
            class="btn-ghost"
            @click="resetQuizState(true)"
          >
            再温习一遍题目
          </button>
        </div>
      </div>
    </div>

    <!-- 状态 B：互动答题区 -->
    <div v-else-if="currentQuestion" class="quiz-body">
      <div class="question-meta">
        <span class="step-tag">
          第 {{ stepIndex + 1 }} / {{ quiz.questions.length }} 题
        </span>
        <span class="seal-preview-hint">
          全部答对即可盖下「{{ quiz.sealText }}」朱砂印章并存入数据库
        </span>
      </div>

      <p class="question-text">{{ currentQuestion.question }}</p>

      <div class="options-grid">
        <button
          v-for="(opt, idx) in currentQuestion.options"
          :key="idx"
          type="button"
          :class="[
            'option-btn',
            {
              'is-correct': isAnswered && idx === currentQuestion.answerIndex,
              'is-wrong':
                isAnswered &&
                selectedOption === idx &&
                idx !== currentQuestion.answerIndex,
              'is-dimmed':
                isAnswered &&
                idx !== currentQuestion.answerIndex &&
                selectedOption !== idx
            }
          ]"
          :disabled="isAnswered"
          @click="chooseOption(idx)"
        >
          <span class="opt-letter">{{ ['A', 'B', 'C', 'D'][idx] }}</span>
          <span class="opt-label">{{ opt }}</span>
        </button>
      </div>

      <!-- 答题即时反馈与营造解析 -->
      <Transition name="feedback-fade">
        <div
          v-if="isAnswered"
          :class="['feedback-box', isCurrentCorrect ? 'correct' : 'wrong']"
        >
          <div class="feedback-head">
            <strong>
              {{ isCurrentCorrect ? '✓ 回答正确！' : '✕ 差一点点，再细品一下营造原理：' }}
            </strong>
          </div>
          <p class="feedback-explanation">{{ currentQuestion.explanation }}</p>

          <div class="feedback-actions">
            <button
              v-if="!isCurrentCorrect"
              type="button"
              class="btn-secondary"
              @click="retryCurrentQuestion"
            >
              重新作答本题
            </button>

            <button
              v-else
              type="button"
              class="btn-primary"
              :disabled="claiming"
              @click="handleNextOrFinish"
            >
              {{
                claiming
                  ? '正在落印入库…'
                  : isLastQuestion
                    ? `盖下「${quiz.sealText}」朱砂印 →`
                    : '进入下一题 →'
              }}
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.quiz-stamp-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-top: 3px solid var(--color-primary);
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(44, 38, 35, 0.06);
}

.quiz-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 20px 26px;
  background: linear-gradient(
    90deg,
    rgba(140, 45, 25, 0.06) 0%,
    rgba(246, 242, 234, 0.4) 100%
  );
  border-bottom: 1px solid var(--color-border);
}

.quiz-eyebrow {
  display: block;
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--color-primary);
  margin-bottom: 4px;
}

.quiz-title-group h3 {
  font-size: 20px;
  letter-spacing: 2px;
  color: var(--color-ink);
}

.quiz-progress-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.progress-pill {
  padding: 5px 12px;
  background: var(--color-bg);
  border: 1px solid var(--color-border-strong);
  border-radius: 999px;
  font-size: 13px;
  color: var(--color-ink-muted);
}

.progress-pill strong {
  color: var(--color-primary);
}

.passport-link-btn {
  padding: 6px 14px;
  background: transparent;
  border: 1px solid var(--color-primary);
  border-radius: 999px;
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.passport-link-btn:hover {
  background: var(--color-primary);
  color: #f8f4ec;
}

/* 答题主区 */
.quiz-body {
  padding: 24px 26px 28px;
}

.question-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.step-tag {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-primary);
  background: rgba(140, 45, 25, 0.1);
  padding: 3px 10px;
  border-radius: 2px;
  letter-spacing: 1px;
}

.seal-preview-hint {
  font-size: 12px;
  color: var(--color-ink-light);
}

.question-text {
  font-size: 17px;
  font-weight: 600;
  color: var(--color-ink);
  line-height: 1.75;
  margin-bottom: 20px;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 680px) {
  .options-grid {
    grid-template-columns: 1fr;
  }
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  background: var(--color-bg);
  border: 1px solid var(--color-border-strong);
  border-radius: 4px;
  text-align: left;
  color: var(--color-ink);
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  background: #fffdf8;
  transform: translateY(-1px);
}

.option-btn:disabled {
  cursor: default;
}

.opt-letter {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background: var(--color-surface);
  color: var(--color-ink-muted);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.option-btn.is-correct {
  background: #edf5ef;
  border-color: #2f7249;
  color: #1e4d30;
}

.option-btn.is-correct .opt-letter {
  background: #2f7249;
  border-color: #2f7249;
  color: #fff;
}

.option-btn.is-wrong {
  background: #fdf0ee;
  border-color: #b83324;
  color: #841e14;
}

.option-btn.is-wrong .opt-letter {
  background: #b83324;
  border-color: #b83324;
  color: #fff;
}

.option-btn.is-dimmed {
  opacity: 0.52;
}

/* 解析反馈区 */
.feedback-box {
  margin-top: 20px;
  padding: 18px 20px;
  border-radius: 4px;
  border-left: 4px solid transparent;
}

.feedback-box.correct {
  background: #f1f7f2;
  border-left-color: #2f7249;
}

.feedback-box.wrong {
  background: #fcf3f1;
  border-left-color: #b83324;
}

.feedback-head {
  font-size: 15px;
  margin-bottom: 6px;
}

.feedback-box.correct .feedback-head {
  color: #215736;
}

.feedback-box.wrong .feedback-head {
  color: #9b261a;
}

.feedback-explanation {
  font-size: 14px;
  line-height: 1.85;
  color: #3e3631;
  margin-bottom: 14px;
}

.feedback-actions {
  display: flex;
  justify-content: flex-end;
}

/* 已盖章通关态 */
.stamped-panel {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 28px 30px;
  background: radial-gradient(
    circle at 12% 50%,
    rgba(168, 37, 26, 0.06) 0%,
    transparent 55%
  );
}

.seal-showcase {
  padding: 12px;
  background: #f8f3e8;
  border: 1px dashed rgba(168, 37, 26, 0.35);
  border-radius: 6px;
}

.stamped-info {
  flex: 1;
}

.stamped-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.done-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 10px;
  background: rgba(168, 37, 26, 0.12);
  color: #9e2318;
  border-radius: 2px;
}

.db-badge {
  font-size: 12px;
  padding: 2px 10px;
  background: #e8f3ec;
  color: #25613d;
  border-radius: 2px;
}

.db-badge.is-local {
  background: #f5efe3;
  color: #7d674d;
}

.stamped-info h4 {
  font-size: 21px;
  letter-spacing: 2px;
  margin-bottom: 6px;
  color: var(--color-ink);
}

.stamped-meta {
  font-size: 13px;
  color: var(--color-ink-light);
  margin-bottom: 18px;
}

.stamped-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-primary {
  padding: 9px 20px;
  background: var(--color-primary);
  color: #f8f4ec;
  border: none;
  border-radius: 3px;
  font-size: 14px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary:hover {
  background: var(--color-primary-hover);
}

.btn-secondary {
  padding: 9px 18px;
  background: var(--color-bg);
  color: var(--color-ink);
  border: 1px solid var(--color-border-strong);
  border-radius: 3px;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.btn-secondary:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.btn-ghost {
  padding: 9px 14px;
  background: transparent;
  color: var(--color-ink-light);
  border: none;
  font-size: 13px;
  cursor: pointer;
}

.btn-ghost:hover {
  color: var(--color-primary);
}

.feedback-fade-enter-active,
.feedback-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.feedback-fade-enter-from,
.feedback-fade-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

@media (max-width: 680px) {
  .stamped-panel {
    flex-direction: column;
    text-align: center;
  }

  .stamped-badges,
  .stamped-actions {
    justify-content: center;
  }
}
</style>
