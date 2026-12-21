<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchSiteOverview, createComment } from '../../api/buildingApi'
import { allSealCatalog } from '../../data/buildingQuizzes'
import { buildings as fallbackBuildings } from '../../data/buildings'
import { useStamps } from '../../composables/useStamps'
import CinnabarSeal from '../building/CinnabarSeal.vue'

const router = useRouter()
const {
  totalCount,
  collectedCount,
  allCollected,
  ensureLoaded,
  getStampByBuildingId,
  openPassport
} = useStamps()

const loading = ref(true)
const overview = ref({
  source: 'local',
  stats: {
    buildingCount: fallbackBuildings.length,
    commentCount: 0,
    favoriteCount: 0,
    totalStampsClaimed: 0,
    visitorStampCount: 0,
    visitorFavoriteCount: 0
  },
  stampCountsByBuilding: {},
  favoriteCountsByBuilding: {},
  commentCountsByBuilding: {},
  recentComments: [],
  popularBuildings: []
})

// 首页快捷留痕（直写 MySQL comments 表，答辩时可直观演示实时入库）
const composerOpen = ref(false)
const noteBuildingId = ref(fallbackBuildings[0]?.id || 'taihedian')
const noteAuthor = ref('')
const noteContent = ref('')
const submitting = ref(false)
const submitHint = ref('')

const isMysqlConnected = computed(() => overview.value.source === 'mysql')

const stampProgressPercent = computed(() => {
  if (!totalCount) return 0
  return Math.round((collectedCount.value / totalCount) * 100)
})

const sealSlots = computed(() =>
  allSealCatalog.map((item) => {
    const record = getStampByBuildingId(item.buildingId)
    return {
      ...item,
      collected: Boolean(record),
      record,
      globalClaimedCount: overview.value.stampCountsByBuilding?.[item.buildingId] || 0
    }
  })
)

const buildingOptions = computed(() => {
  if (overview.value.popularBuildings?.length) {
    return overview.value.popularBuildings
  }
  return fallbackBuildings
})

async function loadOverview() {
  loading.value = true
  try {
    const [data] = await Promise.all([fetchSiteOverview(), ensureLoaded()])
    overview.value = data
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOverview()
})

function handleSealClick(slot) {
  if (slot.collected) {
    router.push({ name: 'building-detail', params: { id: slot.buildingId } })
  } else {
    router.push({
      name: 'building-detail',
      params: { id: slot.buildingId },
      hash: '#quiz-stamp'
    })
  }
}

function goToBuilding(id) {
  router.push({ name: 'building-detail', params: { id } })
}

async function handleSubmitQuickNote() {
  const content = noteContent.value.trim()
  if (!content || submitting.value) return

  submitting.value = true
  submitHint.value = ''
  try {
    await createComment(noteBuildingId.value, {
      author: noteAuthor.value.trim() || '寻迹游人',
      content
    })
    noteContent.value = ''
    submitHint.value = isMysqlConnected.value
      ? '已写入 MySQL 数据库并实时更新动态'
      : '已保存至本地浏览器缓存'
    await loadOverview()
    setTimeout(() => {
      composerOpen.value = false
      submitHint.value = ''
    }, 1100)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="heritage-pulse" aria-label="九州寻迹实时印谱与数据库动态">
    <!-- 顶部水墨层峦剪影：从宣纸底色丝滑过渡至松烟黛青展陈底 -->
    <svg
      class="mountain-edge edge-top"
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 0 L1440 0 L1440 54 C1260 90, 1080 22, 880 58 C690 92, 490 26, 290 60 C160 82, 70 50, 0 38 Z"
        fill="#f6f2ea"
        fill-opacity="0.2"
      />
      <path
        d="M0 0 L1440 0 L1440 34 C1210 64, 1020 16, 810 44 C590 70, 390 16, 190 46 C100 58, 42 36, 0 26 Z"
        fill="#f6f2ea"
        fill-opacity="0.52"
      />
      <path
        d="M0 0 L1440 0 L1440 18 C1160 44, 930 10, 690 30 C460 50, 240 12, 0 22 Z"
        fill="#f6f2ea"
      />
    </svg>

    <div class="pulse-inner">
      <!-- 1. 头部：标题 + 数据库连接状态 + 实时全站四维计数 -->
      <header class="pulse-header">
        <div class="header-title-group">
          <div class="header-eyebrow-row">
            <span class="index-tag">05 / 寻 迹 实 况</span>
            <span
              :class="['db-status-pill', isMysqlConnected ? 'is-live' : 'is-local']"
              :title="
                isMysqlConnected
                  ? '数据正实时读取自本地 Django + MySQL 8 数据库'
                  : '当前未连接后端，已自动降级为本地浏览器缓存'
              "
            >
              <span class="status-dot" />
              {{ isMysqlConnected ? 'MySQL 实时同步' : '本地缓存预览' }}
            </span>
          </div>
          <h2>游历印谱与全站动态</h2>
          <p class="header-desc">
            每一枚朱砂印章、每一次收藏与落笔札记，都实时汇入华夏古建典藏档案库。
          </p>
        </div>

        <div class="kpi-strip" aria-label="数据库实时统计指标">
          <div class="kpi-item">
            <strong class="kpi-num">{{ overview.stats.buildingCount }}</strong>
            <span class="kpi-label">典藏古建</span>
          </div>
          <div class="kpi-item">
            <strong class="kpi-num is-cinnabar">
              {{ overview.stats.totalStampsClaimed }}
            </strong>
            <span class="kpi-label">累计盖章</span>
          </div>
          <div class="kpi-item">
            <strong class="kpi-num">{{ overview.stats.favoriteCount }}</strong>
            <span class="kpi-label">典藏收藏</span>
          </div>
          <div class="kpi-item">
            <strong class="kpi-num">{{ overview.stats.commentCount }}</strong>
            <span class="kpi-label">游历札记</span>
          </div>
        </div>
      </header>

      <!-- 2. 我的九州朱砂印谱实时入口（6枚印章横卷一字排开） -->
      <div class="stamp-showcase">
        <div class="showcase-bar">
          <div class="progress-head">
            <span class="sub-eyebrow">MY STAMP PASSPORT</span>
            <div class="progress-title-row">
              <h3>我的九州游历印谱</h3>
              <span class="progress-badge">
                {{
                  allCollected
                    ? '六印圆满 · 古建寻迹大成'
                    : `已点亮 ${collectedCount} / ${totalCount} 枚朱砂印`
                }}
              </span>
            </div>
            <div class="progress-track" aria-hidden="true">
              <div
                class="progress-fill"
                :style="{ width: `${stampProgressPercent}%` }"
              />
            </div>
          </div>

          <button
            type="button"
            class="passport-open-btn"
            @click="openPassport"
          >
            展开完整印谱卷轴
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        <div class="seal-grid">
          <button
            v-for="slot in sealSlots"
            :key="slot.buildingId"
            type="button"
            :class="['seal-tile', { 'is-collected': slot.collected }]"
            @click="handleSealClick(slot)"
          >
            <span class="tile-region">{{ slot.region }}</span>

            <div class="tile-seal-wrap">
              <CinnabarSeal
                :text="slot.sealText"
                :size="76"
                :muted="!slot.collected"
              />
            </div>

            <strong class="tile-name">{{ slot.buildingName }}</strong>
            <span class="tile-status">
              <template v-if="slot.collected">
                已得印 · {{ slot.record?.earnedAt?.slice(0, 10) || '已入谱' }}
              </template>
              <template v-else>去答题盖章 →</template>
            </span>

            <small class="tile-crowd">
              全站 {{ slot.globalClaimedCount }} 人已得印
            </small>
          </button>
        </div>
      </div>

      <!-- 3. 底部双栏实况：左「最新游历札记」+ 右「热门古建探访榜」 -->
      <div class="live-streams">
        <!-- 左栏：最新访客札记（支持首页直接落笔写入 MySQL） -->
        <div class="stream-notes">
          <div class="stream-head">
            <div>
              <span class="sub-eyebrow">RECENT FIELD NOTES</span>
              <h3>最新游历札记</h3>
            </div>

            <button
              type="button"
              class="compose-toggle-btn"
              @click="composerOpen = !composerOpen"
            >
              {{ composerOpen ? '收起题记' : '+ 即刻留痕' }}
            </button>
          </div>

          <!-- 可折叠快捷题记表单（直接 POST 到 Django + MySQL） -->
          <Transition name="fade-slide">
            <form
              v-if="composerOpen"
              class="quick-composer"
              @submit.prevent="handleSubmitQuickNote"
            >
              <div class="composer-row">
                <label class="composer-field">
                  <span>选择古建</span>
                  <select v-model="noteBuildingId">
                    <option
                      v-for="b in buildingOptions"
                      :key="b.id"
                      :value="b.id"
                    >
                      {{ b.name }}（{{ b.region }}）
                    </option>
                  </select>
                </label>
                <label class="composer-field">
                  <span>署名</span>
                  <input
                    v-model="noteAuthor"
                    type="text"
                    maxlength="24"
                    placeholder="如：寻迹游人"
                  />
                </label>
              </div>
              <textarea
                v-model="noteContent"
                rows="3"
                maxlength="300"
                placeholder="写下你对这座古建筑的观感或学习笔记，提交后实时同步至数据库与对应详情页…"
                required
              />
              <div class="composer-footer">
                <span class="composer-hint">
                  {{ submitHint || '同步展示于首页动态与该建筑详情页留言板' }}
                </span>
                <button
                  type="submit"
                  class="composer-submit"
                  :disabled="submitting || !noteContent.trim()"
                >
                  {{ submitting ? '落笔中…' : '落笔留痕' }}
                </button>
              </div>
            </form>
          </Transition>

          <div v-if="loading" class="stream-empty">正在读取古建典藏动态…</div>

          <div
            v-else-if="!overview.recentComments.length"
            class="stream-empty"
          >
            <p>笔墨未落，山河待题。</p>
            <span>
              点击上方「+ 即刻留痕」，或步入任意建筑详情页写下全站第一则游历札记。
            </span>
          </div>

          <ul v-else class="notes-list">
            <li
              v-for="note in overview.recentComments"
              :key="note.id"
              class="note-item"
              @click="goToBuilding(note.buildingId)"
            >
              <div class="note-top">
                <span class="note-building-tag">
                  {{ note.buildingName }}
                  <small v-if="note.buildingRegion">· {{ note.buildingRegion }}</small>
                </span>
                <span class="note-meta">
                  <strong>{{ note.author }}</strong>
                  <time>{{ note.createdAt }}</time>
                </span>
              </div>
              <p class="note-body">{{ note.content }}</p>
            </li>
          </ul>
        </div>

        <!-- 右栏：热门古建探访榜（结合印章、收藏、札记实时排行） -->
        <aside class="stream-ranking">
          <div class="stream-head">
            <div>
              <span class="sub-eyebrow">HERITAGE POPULARITY</span>
              <h3>古建探访热度榜</h3>
            </div>
            <span class="rank-caption">印章 · 收藏 · 札记</span>
          </div>

          <ol class="rank-list">
            <li
              v-for="(item, idx) in overview.popularBuildings"
              :key="item.id"
              class="rank-item"
              @click="goToBuilding(item.id)"
            >
              <span :class="['rank-index', { 'is-top': idx < 3 }]">
                {{ String(idx + 1).padStart(2, '0') }}
              </span>

              <img
                :src="item.cover"
                :alt="item.name"
                class="rank-thumb"
              />

              <div class="rank-info">
                <div class="rank-title-row">
                  <strong>{{ item.name }}</strong>
                  <small>{{ item.region }}</small>
                </div>
                <div class="rank-stats">
                  <span>印 {{ item.stampCount }}</span>
                  <span>·</span>
                  <span>藏 {{ item.favoriteCount }}</span>
                  <span>·</span>
                  <span>评 {{ item.commentCount }}</span>
                </div>
              </div>

              <span class="rank-arrow" aria-hidden="true">↗</span>
            </li>
          </ol>
        </aside>
      </div>
    </div>

    <!-- 底部水墨远山剪影：清透衔接回下方宣纸页脚，杜绝生硬色块断层 -->
    <svg
      class="mountain-edge edge-bottom"
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 72 C190 22, 370 42, 560 70 C760 100, 960 20, 1160 52 C1290 72, 1380 42, 1440 56 L1440 110 L0 110 Z"
        fill="#f6f2ea"
        fill-opacity="0.22"
      />
      <path
        d="M0 86 C220 48, 420 82, 650 58 C860 36, 1070 84, 1280 56 C1360 46, 1405 62, 1440 70 L1440 110 L0 110 Z"
        fill="#f6f2ea"
        fill-opacity="0.55"
      />
      <path
        d="M0 96 C270 68, 510 98, 770 78 C1010 60, 1220 96, 1440 78 L1440 110 L0 110 Z"
        fill="#f6f2ea"
      />
    </svg>
  </section>
</template>

<style scoped>
.heritage-pulse {
  position: relative;
  width: 100%;
  background:
    radial-gradient(ellipse at 18% 22%, rgba(44, 74, 88, 0.45), transparent 55%),
    radial-gradient(ellipse at 86% 78%, rgba(140, 45, 25, 0.16), transparent 50%),
    linear-gradient(180deg, #18252c 0%, #152128 55%, #1d2427 100%);
  color: #f3ede1;
  padding: 122px 0 132px;
  overflow: hidden;
}

/* 顶部与底部水墨层峦剪影 */
.mountain-edge {
  position: absolute;
  left: 0;
  width: 100%;
  height: 92px;
  display: block;
  pointer-events: none;
  z-index: 2;
}

.edge-top {
  top: -1px;
}

.edge-bottom {
  bottom: -1px;
}

.pulse-inner {
  position: relative;
  z-index: 3;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 48px);
}

/* 1. 顶部标题与实时四维 KPI */
.pulse-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px 40px;
  padding-bottom: 36px;
  border-bottom: 1px solid rgba(227, 218, 203, 0.14);
}

.header-eyebrow-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-bottom: 12px;
}

.index-tag {
  font-size: 13px;
  letter-spacing: 3px;
  color: #d6b47c;
}

.db-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 1px;
  border: 1px solid rgba(227, 218, 203, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(243, 237, 225, 0.85);
}

.db-status-pill.is-live {
  border-color: rgba(114, 209, 168, 0.42);
  background: rgba(45, 134, 96, 0.18);
  color: #9fe8c6;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #d6b47c;
}

.db-status-pill.is-live .status-dot {
  background: #67dfa8;
  box-shadow: 0 0 0 4px rgba(103, 223, 168, 0.22);
  animation: livePulse 2.2s infinite ease-in-out;
}

@keyframes livePulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.65;
    transform: scale(0.86);
  }
}

.header-title-group h2 {
  font-size: clamp(26px, 3vw, 36px);
  font-weight: 600;
  letter-spacing: 5px;
  line-height: 1.3;
  color: #faf5eb;
  margin-bottom: 10px;
}

.header-desc {
  font-size: 14px;
  letter-spacing: 0.8px;
  color: rgba(227, 218, 203, 0.72);
  max-width: 520px;
}

.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 28px;
}

.kpi-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-left: 22px;
  border-left: 1px solid rgba(214, 180, 124, 0.24);
}

.kpi-item:first-child {
  padding-left: 0;
  border-left: none;
}

.kpi-num {
  font-size: clamp(28px, 2.8vw, 36px);
  font-weight: 700;
  line-height: 1.1;
  color: #f7efe0;
  letter-spacing: 1px;
}

.kpi-num.is-cinnabar {
  color: #e67d69;
}

.kpi-label {
  margin-top: 6px;
  font-size: 12px;
  letter-spacing: 2px;
  color: rgba(227, 218, 203, 0.64);
}

/* 2. 六印横卷展陈区 */
.stamp-showcase {
  padding: 40px 0 46px;
  border-bottom: 1px solid rgba(227, 218, 203, 0.14);
}

.showcase-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.sub-eyebrow {
  display: block;
  font-size: 11px;
  letter-spacing: 3px;
  color: rgba(214, 180, 124, 0.8);
  margin-bottom: 6px;
}

.progress-head {
  flex: 1 1 360px;
  max-width: 560px;
}

.progress-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 12px;
}

.progress-title-row h3,
.stream-head h3 {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #faf4e8;
}

.progress-badge {
  font-size: 13px;
  letter-spacing: 1px;
  color: #e2c086;
}

.progress-track {
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #c99d58, #d14836);
  transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.passport-open-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(214, 180, 124, 0.12);
  border: 1px solid rgba(214, 180, 124, 0.45);
  color: #f3e2be;
  border-radius: 2px;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: all 0.25s ease;
}

.passport-open-btn:hover {
  background: rgba(214, 180, 124, 0.22);
  border-color: #e5c489;
  transform: translateY(-1px);
}

.seal-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}

.seal-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 12px 16px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(227, 218, 203, 0.14);
  border-radius: 3px;
  color: #f3ede1;
  cursor: pointer;
  transition:
    transform 0.28s ease,
    border-color 0.28s ease,
    background 0.28s ease,
    box-shadow 0.28s ease;
}

.seal-tile:hover {
  transform: translateY(-4px);
  border-color: rgba(214, 180, 124, 0.55);
  background: rgba(255, 255, 255, 0.07);
}

.seal-tile.is-collected {
  background: linear-gradient(
    180deg,
    rgba(249, 244, 234, 0.96) 0%,
    rgba(240, 231, 214, 0.92) 100%
  );
  border-color: rgba(214, 180, 124, 0.7);
  color: #2c2623;
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.24);
}

.seal-tile.is-collected:hover {
  border-color: #c84231;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.3);
}

/* 未点亮印章在深色底下的淡金拓印色 */
.seal-tile:not(.is-collected) :deep(.cinnabar-seal.is-muted) {
  color: rgba(227, 218, 203, 0.26);
}

.tile-region {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 11px;
  letter-spacing: 1px;
  opacity: 0.6;
}

.tile-seal-wrap {
  margin: 10px 0 12px;
}

.tile-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
  margin-bottom: 4px;
}

.tile-status {
  font-size: 12px;
  letter-spacing: 0.6px;
  color: #d6b47c;
  margin-bottom: 6px;
}

.seal-tile.is-collected .tile-status {
  color: #9e2a2b;
  font-weight: 600;
}

.tile-crowd {
  font-size: 11px;
  letter-spacing: 0.8px;
  opacity: 0.58;
}

/* 3. 底部双栏动态 */
.live-streams {
  padding-top: 44px;
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: clamp(28px, 4.5vw, 56px);
  align-items: start;
}

.stream-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.compose-toggle-btn {
  padding: 7px 15px;
  background: rgba(168, 37, 26, 0.26);
  border: 1px solid rgba(230, 125, 105, 0.5);
  color: #f8dfd8;
  border-radius: 2px;
  font-size: 13px;
  letter-spacing: 1.5px;
  cursor: pointer;
  transition: all 0.22s ease;
}

.compose-toggle-btn:hover {
  background: rgba(168, 37, 26, 0.45);
  border-color: #f0a292;
}

/* 首页快捷题记表单 */
.quick-composer {
  margin-bottom: 22px;
  padding: 18px 20px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(214, 180, 124, 0.28);
  border-radius: 3px;
}

.composer-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 12px;
}

.composer-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  letter-spacing: 1.5px;
  color: rgba(227, 218, 203, 0.72);
}

.composer-field select,
.composer-field input,
.quick-composer textarea {
  width: 100%;
  padding: 9px 12px;
  background: rgba(14, 21, 26, 0.65);
  border: 1px solid rgba(227, 218, 203, 0.2);
  border-radius: 2px;
  color: #f7f1e6;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease;
}

.composer-field select:focus,
.composer-field input:focus,
.quick-composer textarea:focus {
  border-color: #d6b47c;
}

.quick-composer textarea {
  resize: vertical;
  min-height: 76px;
  margin-bottom: 12px;
  line-height: 1.7;
}

.composer-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.composer-hint {
  font-size: 12px;
  color: #d6b47c;
}

.composer-submit {
  padding: 8px 20px;
  background: #9e2a2b;
  border: none;
  border-radius: 2px;
  color: #fcf7ee;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: background 0.22s ease;
}

.composer-submit:hover:not(:disabled) {
  background: #b53233;
}

.composer-submit:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.stream-empty {
  padding: 36px 20px;
  border-top: 1px solid rgba(227, 218, 203, 0.14);
  border-bottom: 1px solid rgba(227, 218, 203, 0.14);
  text-align: center;
  color: rgba(227, 218, 203, 0.72);
}

.stream-empty p {
  font-size: 16px;
  letter-spacing: 3px;
  color: #f2e8d7;
  margin-bottom: 8px;
}

.stream-empty span {
  font-size: 13px;
  opacity: 0.78;
}

/* 札记列表（无厚重卡片，纯细线书卷流） */
.notes-list {
  list-style: none;
}

.note-item {
  padding: 18px 14px;
  border-top: 1px solid rgba(227, 218, 203, 0.14);
  cursor: pointer;
  transition: background 0.22s ease, padding-left 0.22s ease;
}

.note-item:last-child {
  border-bottom: 1px solid rgba(227, 218, 203, 0.14);
}

.note-item:hover {
  background: rgba(255, 255, 255, 0.04);
  padding-left: 20px;
}

.note-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  margin-bottom: 8px;
}

.note-building-tag {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: #e4c389;
}

.note-building-tag small {
  font-size: 11px;
  font-weight: 400;
  opacity: 0.76;
}

.note-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: rgba(227, 218, 203, 0.62);
}

.note-meta strong {
  font-weight: 500;
  color: rgba(243, 237, 225, 0.85);
}

.note-body {
  font-size: 14px;
  line-height: 1.8;
  color: rgba(243, 237, 225, 0.86);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 右栏：热门探访榜 */
.rank-caption {
  font-size: 12px;
  letter-spacing: 1.5px;
  color: rgba(227, 218, 203, 0.56);
}

.rank-list {
  list-style: none;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 10px;
  border-top: 1px solid rgba(227, 218, 203, 0.12);
  cursor: pointer;
  transition: background 0.22s ease, transform 0.22s ease;
}

.rank-item:last-child {
  border-bottom: 1px solid rgba(227, 218, 203, 0.12);
}

.rank-item:hover {
  background: rgba(255, 255, 255, 0.045);
  transform: translateX(4px);
}

.rank-index {
  width: 26px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
  color: rgba(227, 218, 203, 0.45);
  flex-shrink: 0;
}

.rank-index.is-top {
  color: #e4c389;
}

.rank-thumb {
  width: 56px;
  height: 40px;
  object-fit: cover;
  border-radius: 2px;
  border: 1px solid rgba(227, 218, 203, 0.2);
  flex-shrink: 0;
}

.rank-info {
  flex: 1;
  min-width: 0;
}

.rank-title-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 3px;
}

.rank-title-row strong {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: #f8f2e7;
}

.rank-title-row small {
  font-size: 12px;
  color: rgba(227, 218, 203, 0.6);
}

.rank-stats {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: rgba(214, 180, 124, 0.8);
}

.rank-arrow {
  font-size: 14px;
  color: rgba(227, 218, 203, 0.4);
  transition: color 0.2s ease, transform 0.2s ease;
}

.rank-item:hover .rank-arrow {
  color: #e4c389;
  transform: translate(2px, -2px);
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1080px) {
  .seal-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .live-streams {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .heritage-pulse {
    padding: 96px 0 108px;
  }

  .kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 18px;
  }

  .kpi-item {
    padding-left: 14px;
  }

  .seal-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .composer-row {
    grid-template-columns: 1fr;
  }
}
</style>
