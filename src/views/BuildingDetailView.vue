<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  fetchBuildings,
  fetchBuildingById,
  fetchFavoriteIds,
  toggleFavorite
} from '../api/buildingApi'
import BuildingSpecs from '../components/building/BuildingSpecs.vue'
import HistoryTimeline from '../components/building/HistoryTimeline.vue'
import CommentBoard from '../components/building/CommentBoard.vue'

const route = useRoute()
const router = useRouter()

const building = ref(null)
const allBuildings = ref([])
const loading = ref(true)
const favoriteIds = ref([])
const lightboxOpen = ref(false)

const isFavorite = computed(() =>
  building.value ? favoriteIds.value.includes(building.value.id) : false
)

const otherBuildings = computed(() =>
  allBuildings.value.filter((item) => item.id !== route.params.id)
)

async function loadPageData(id) {
  loading.value = true
  lightboxOpen.value = false
  try {
    const [detail, list, favs] = await Promise.all([
      fetchBuildingById(id),
      fetchBuildings(),
      fetchFavoriteIds()
    ])
    building.value = detail
    allBuildings.value = list
    favoriteIds.value = favs
    if (detail) {
      document.title = `${detail.name} · 华夏古建志`
    }
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) loadPageData(newId)
  },
  { immediate: true }
)

async function handleToggleFavorite() {
  if (!building.value) return
  favoriteIds.value = await toggleFavorite(building.value.id)
}

function goBackHome() {
  router.push('/')
}
</script>

<template>
  <div v-if="loading" class="state-box">正在加载建筑档案…</div>

  <div v-else-if="building" class="detail-page">
    <!-- 顶部实景大图横幅 -->
    <section
      class="detail-hero"
      :style="
        !building.cover
          ? { background: `linear-gradient(135deg, ${building.accentColor}, #1e1916)` }
          : undefined
      "
    >
      <img
        v-if="building.cover"
        :src="building.cover"
        :alt="`${building.name} 实景摄影`"
        class="hero-bg-photo"
      />
      <div class="hero-scrim" aria-hidden="true" />

      <div class="hero-inner">
        <div class="hero-actions">
          <button type="button" class="back-btn" @click="goBackHome">
            ← 返回首页
          </button>
          <button
            type="button"
            :class="['fav-action-btn', { active: isFavorite }]"
            @click="handleToggleFavorite"
          >
            {{ isFavorite ? '★ 已收藏档案' : '☆ 收藏档案' }}
          </button>
        </div>

        <div class="meta-badges">
          <span>{{ building.category }}</span>
          <span>{{ building.dynasty }}</span>
          <span>{{ building.location }}</span>
        </div>

        <h1>{{ building.name }}</h1>
        <p class="subtitle">{{ building.subtitle }}</p>
      </div>

      <!-- 底部水墨远山剪影衔接宣纸正文 -->
      <svg
        class="detail-mountain-edge"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 72 C240 24, 480 48, 720 68 C960 88, 1200 26, 1440 54 L1440 100 L0 100 Z"
          fill="#f6f2ea"
          fill-opacity="0.28"
        />
        <path
          d="M0 86 C300 52, 620 88, 960 60 C1180 42, 1340 72, 1440 68 L1440 100 L0 100 Z"
          fill="#f6f2ea"
        />
      </svg>
    </section>

    <div class="detail-content">
      <!-- 核心参数组件 -->
      <BuildingSpecs :specs="building.specs" />

      <!-- 实景图鉴展示（完整无遮挡实景图，支持点击全屏放大） -->
      <section v-if="building.cover" class="content-block">
        <h2 class="section-title">实景图鉴</h2>
        <figure class="photo-showcase" @click="lightboxOpen = true">
          <div class="photo-frame">
            <img
              :src="building.cover"
              :alt="`${building.name} 高清实景`"
              class="showcase-img"
            />
            <span class="zoom-badge">点击查看大图 ⤢</span>
          </div>
          <figcaption class="photo-caption">
            <strong>{{ building.name }}</strong>
            <span>{{ building.location }} · {{ building.structure }}</span>
          </figcaption>
        </figure>
      </section>

      <!-- 建筑概述 -->
      <section class="content-block">
        <h2 class="section-title">建筑概述</h2>
        <p
          v-for="(paragraph, index) in building.description"
          :key="index"
          class="paragraph"
        >
          {{ paragraph }}
        </p>
      </section>

      <!-- 营造特色 -->
      <section class="content-block">
        <h2 class="section-title">营造特色</h2>
        <div class="feature-grid">
          <div
            v-for="feat in building.features"
            :key="feat.title"
            class="feature-card"
          >
            <h3>{{ feat.title }}</h3>
            <p>{{ feat.detail }}</p>
          </div>
        </div>
      </section>

      <!-- 历史沿革组件 -->
      <section class="content-block">
        <h2 class="section-title">历史沿革</h2>
        <HistoryTimeline :items="building.timeline" />
      </section>

      <!-- 游览笔记/留言板组件 -->
      <section class="content-block">
        <h2 class="section-title">观感与学习笔记</h2>
        <CommentBoard :building-id="building.id" />
      </section>

      <!-- 延伸阅览（带实景缩略图卡片） -->
      <section class="content-block">
        <h2 class="section-title">延伸阅览</h2>
        <div class="related-grid">
          <router-link
            v-for="item in otherBuildings"
            :key="item.id"
            :to="{ name: 'building-detail', params: { id: item.id } }"
            class="related-card"
          >
            <div
              class="related-thumb"
              :style="
                item.cover
                  ? { backgroundImage: `url(${item.cover})` }
                  : { background: `linear-gradient(135deg, ${item.accentColor}, #241e1b)` }
              "
            />
            <div class="related-body">
              <span class="related-dynasty">{{ item.dynasty }} · {{ item.region }}</span>
              <strong>{{ item.name }}</strong>
              <span class="related-arrow">前往了解 →</span>
            </div>
          </router-link>
        </div>
      </section>
    </div>

    <!-- 全屏实景灯箱预览 -->
    <Transition name="lightbox-fade">
      <div
        v-if="lightboxOpen && building.cover"
        class="lightbox-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`${building.name} 高清实景大图`"
        @click="lightboxOpen = false"
      >
        <button
          type="button"
          class="lightbox-close"
          aria-label="关闭大图预览"
          @click="lightboxOpen = false"
        >
          ×
        </button>
        <img
          :src="building.cover"
          :alt="building.name"
          class="lightbox-img"
          @click.stop
        />
        <p class="lightbox-caption">
          {{ building.name }} · {{ building.location }}（点击空白处关闭）
        </p>
      </div>
    </Transition>
  </div>

  <div v-else class="state-box">
    <h2>未找到该古建筑档案</h2>
    <p>可能链接路径有误，或该建筑资料尚未收录。</p>
    <button type="button" class="back-primary" @click="goBackHome">
      返回首页
    </button>
  </div>
</template>

<style scoped>
.detail-hero {
  position: relative;
  min-height: clamp(400px, 56vh, 540px);
  color: #f8f4ec;
  display: flex;
  align-items: flex-end;
  padding: 44px 24px 104px;
  overflow: hidden;
  background: #1c1714;
}

.hero-bg-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
  z-index: 0;
}

.hero-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    to top,
    rgba(16, 13, 11, 0.84) 0%,
    rgba(16, 13, 11, 0.42) 52%,
    rgba(16, 13, 11, 0.38) 100%
  );
}

.hero-inner {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1020px;
  margin: 0 auto;
  text-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
}

.hero-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 36px;
}

.back-btn,
.fav-action-btn {
  background: rgba(18, 15, 12, 0.42);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(246, 242, 234, 0.45);
  color: #f8f4ec;
  padding: 7px 18px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s, border-color 0.2s;
}

.back-btn:hover,
.fav-action-btn:hover {
  background: rgba(246, 242, 234, 0.22);
  border-color: #f0cf8e;
}

.fav-action-btn.active {
  background: var(--color-primary);
  border-color: #f0cf8e;
}

.meta-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.meta-badges span {
  font-size: 12px;
  padding: 4px 12px;
  background: rgba(18, 15, 12, 0.38);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(240, 207, 142, 0.45);
  border-radius: var(--radius-sm);
  letter-spacing: 1px;
  color: #f4e8d2;
}

.detail-hero h1 {
  font-size: clamp(38px, 4.8vw, 54px);
  letter-spacing: 8px;
  margin-bottom: 10px;
}

.subtitle {
  font-size: clamp(16px, 1.8vw, 19px);
  color: rgba(248, 244, 236, 0.88);
}

.detail-mountain-edge {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: clamp(46px, 5.5vw, 76px);
  z-index: 3;
  pointer-events: none;
  display: block;
}

.detail-content {
  position: relative;
  z-index: 4;
  max-width: 1020px;
  margin: -34px auto 0;
  padding: 0 24px;
}

.content-block {
  margin-top: 52px;
}

/* 实景图鉴展示卡 */
.photo-showcase {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  overflow: hidden;
  cursor: zoom-in;
  box-shadow: 0 14px 34px rgba(44, 38, 35, 0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.photo-showcase:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 42px rgba(44, 38, 35, 0.12);
}

.photo-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #221d19;
}

.showcase-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.55s ease;
}

.photo-showcase:hover .showcase-img {
  transform: scale(1.03);
}

.zoom-badge {
  position: absolute;
  right: 16px;
  bottom: 16px;
  padding: 6px 14px;
  background: rgba(18, 15, 12, 0.68);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(240, 207, 142, 0.45);
  border-radius: 999px;
  color: #f8f4ec;
  font-size: 12px;
  letter-spacing: 1px;
}

.photo-caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 20px;
  font-size: 13px;
  color: var(--color-ink-muted);
}

.photo-caption strong {
  color: var(--color-ink);
  font-size: 15px;
  letter-spacing: 2px;
}

.paragraph {
  font-size: 16px;
  color: #3e3631;
  text-indent: 2em;
  margin-bottom: 14px;
  line-height: 2;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.feature-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 22px;
  border-radius: var(--radius-md);
}

.feature-card h3 {
  font-size: 18px;
  color: var(--color-primary);
  margin-bottom: 8px;
}

.feature-card p {
  font-size: 14px;
  color: var(--color-ink-muted);
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
}

.related-card {
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  text-decoration: none;
  color: var(--color-ink);
  transition: border-color 0.2s, transform 0.25s, box-shadow 0.25s;
}

.related-card:hover {
  border-color: var(--color-primary);
  transform: translateY(-4px);
  box-shadow: 0 12px 26px rgba(44, 38, 35, 0.1);
}

.related-thumb {
  height: 128px;
  background-size: cover;
  background-position: center;
}

.related-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 18px;
}

.related-dynasty {
  font-size: 12px;
  color: var(--color-ink-light);
}

.related-body strong {
  font-size: 19px;
  letter-spacing: 2px;
}

.related-arrow {
  font-size: 13px;
  color: var(--color-primary);
  margin-top: 4px;
}

/* 全屏实景灯箱 */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(12, 10, 8, 0.92);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 32px 24px;
  cursor: zoom-out;
}

.lightbox-close {
  position: fixed;
  top: 22px;
  right: 28px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(246, 242, 234, 0.4);
  background: rgba(255, 255, 255, 0.08);
  color: #f6f2ea;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}

.lightbox-img {
  max-width: min(92vw, 1320px);
  max-height: 82vh;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
  cursor: default;
}

.lightbox-caption {
  font-size: 14px;
  color: rgba(246, 242, 234, 0.76);
  letter-spacing: 1px;
}

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 0.24s ease;
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
}

.state-box {
  text-align: center;
  padding: 100px 24px;
  color: var(--color-ink-muted);
}

.state-box p {
  margin: 10px 0 24px;
}

.back-primary {
  padding: 10px 24px;
  background: var(--color-primary);
  color: var(--color-bg);
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
}
</style>
