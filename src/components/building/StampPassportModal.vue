<script setup>
import { useRouter } from 'vue-router'
import { allSealCatalog } from '../../data/buildingQuizzes'
import { useStamps } from '../../composables/useStamps'
import CinnabarSeal from './CinnabarSeal.vue'

const router = useRouter()
const {
  passportOpen,
  collectedCount,
  totalCount,
  allCollected,
  dataSource,
  getStampByBuildingId,
  closePassport
} = useStamps()

function handleSealClick(buildingId) {
  closePassport()
  router.push({ name: 'building-detail', params: { id: buildingId } })
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="passportOpen"
        class="passport-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="华夏古建游学印谱"
        @click="closePassport"
      >
        <div class="passport-scroll" @click.stop>
          <!-- 顶部古籍卷眉 -->
          <header class="passport-header">
            <div>
              <span class="passport-eyebrow">HERITAGE STAMP PASSPORT</span>
              <h2>华夏古建游学印谱</h2>
              <p class="passport-sub">
                已集齐 <strong>{{ collectedCount }} / {{ totalCount }}</strong> 枚朱砂寻迹印
                <span class="source-pill">
                  {{ dataSource === 'mysql' ? 'MySQL 实时同步' : '本地缓存模式' }}
                </span>
              </p>
            </div>
            <button
              type="button"
              class="close-btn"
              aria-label="关闭印谱"
              @click="closePassport"
            >
              ×
            </button>
          </header>

          <!-- 集齐 6 枚解锁结业鎏金锦带 -->
          <div v-if="allCollected" class="completion-banner">
            <span class="banner-icon">✦</span>
            <div>
              <strong>九州遍览 · 华夏古建通识游学已圆满！</strong>
              <p>你已走遍六大传世古建并全部通关答题，集齐完整六枚朱砂寻迹印。</p>
            </div>
          </div>

          <!-- 六枚古籍印谱格 -->
          <div class="seals-grid">
            <button
              v-for="item in allSealCatalog"
              :key="item.buildingId"
              type="button"
              :class="['seal-slot', { collected: Boolean(getStampByBuildingId(item.buildingId)) }]"
              @click="handleSealClick(item.buildingId)"
            >
              <CinnabarSeal
                :text="item.sealText"
                :size="82"
                :muted="!getStampByBuildingId(item.buildingId)"
              />

              <div class="slot-meta">
                <strong>{{ item.buildingName }}</strong>
                <small>{{ item.region }} · {{ item.sealSub }}</small>
                <span
                  v-if="getStampByBuildingId(item.buildingId)"
                  class="slot-date"
                >
                  已印 · {{ getStampByBuildingId(item.buildingId).earnedAt }}
                </span>
                <span v-else class="slot-todo">未集 · 前往答题盖章 →</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.passport-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(16, 13, 10, 0.72);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.passport-scroll {
  width: min(860px, 100%);
  max-height: 88vh;
  overflow-y: auto;
  background: #f8f3e9;
  border: 2px solid #c7b08c;
  border-radius: 6px;
  padding: 28px 30px;
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.45);
}

.passport-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid #dfd4c2;
  margin-bottom: 22px;
}

.passport-eyebrow {
  display: block;
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--color-primary);
  margin-bottom: 4px;
}

.passport-header h2 {
  font-size: 26px;
  letter-spacing: 5px;
  color: var(--color-ink);
  margin-bottom: 6px;
}

.passport-sub {
  font-size: 14px;
  color: var(--color-ink-muted);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.passport-sub strong {
  color: var(--color-primary);
  font-size: 16px;
}

.source-pill {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(47, 114, 73, 0.12);
  color: #26603c;
}

.close-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background: transparent;
  color: var(--color-ink-muted);
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
}

.close-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.completion-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  margin-bottom: 20px;
  background: linear-gradient(120deg, #9c2e1c 0%, #6e1e12 100%);
  border: 1px solid #e8c47a;
  border-radius: 4px;
  color: #fdf6e6;
}

.banner-icon {
  font-size: 24px;
  color: #f4d284;
}

.completion-banner strong {
  display: block;
  font-size: 16px;
  letter-spacing: 2px;
}

.completion-banner p {
  font-size: 13px;
  opacity: 0.88;
}

.seals-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 760px) {
  .seals-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 500px) {
  .seals-grid {
    grid-template-columns: 1fr;
  }
}

.seal-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 14px 16px;
  background: #fcfaf5;
  border: 1px dashed #d5c7b2;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  transition: all 0.22s ease;
}

.seal-slot:hover {
  border-style: solid;
  border-color: var(--color-primary);
  transform: translateY(-3px);
  box-shadow: 0 10px 22px rgba(44, 38, 35, 0.08);
}

.seal-slot.collected {
  border-style: solid;
  border-color: rgba(168, 37, 26, 0.36);
  background: linear-gradient(180deg, #fffdf9 0%, #faf2e5 100%);
}

.slot-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.slot-meta strong {
  font-size: 16px;
  letter-spacing: 2px;
  color: var(--color-ink);
}

.slot-meta small {
  font-size: 12px;
  color: var(--color-ink-light);
}

.slot-date {
  margin-top: 4px;
  font-size: 11px;
  color: #a8251a;
  font-weight: 600;
}

.slot-todo {
  margin-top: 4px;
  font-size: 12px;
  color: var(--color-ink-muted);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.24s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
