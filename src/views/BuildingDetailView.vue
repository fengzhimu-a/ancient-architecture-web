<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  fetchBuildings,
  fetchBuildingById,
  fetchFavoriteIds,
  toggleFavorite
} from '../api/buildingApi'
import BuildingHotspotExplorer from '../components/building/BuildingHotspotExplorer.vue'
import BuildingSpecs from '../components/building/BuildingSpecs.vue'
import HistoryTimeline from '../components/building/HistoryTimeline.vue'
import BuildingQuizStamp from '../components/building/BuildingQuizStamp.vue'
import CommentBoard from '../components/building/CommentBoard.vue'

const route = useRoute()
const router = useRouter()

const building = ref(null)
const allBuildings = ref([])
const loading = ref(true)
const favoriteIds = ref([])

const isFavorite = computed(() =>
  building.value ? favoriteIds.value.includes(building.value.id) : false
)

const otherBuildings = computed(() =>
  allBuildings.value.filter((item) => item.id !== route.params.id)
)

async function loadPageData(id) {
  loading.value = true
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
    if (route.hash) {
      await nextTick()
      const target = document.querySelector(route.hash)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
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
    <!-- 最顶部：全屏无界高清实景细部交互导览（直接取代原静态横幅图） -->
    <BuildingHotspotExplorer
      :building="building"
      :is-favorite="isFavorite"
      @back="goBackHome"
      @toggle-favorite="handleToggleFavorite"
    />

    <div class="detail-content">
      <!-- 核心参数组件 -->
      <BuildingSpecs :specs="building.specs" />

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

      <!-- 一建一题 · 趣味问答与朱砂集章打卡（实时写入 MySQL） -->
      <section id="quiz-stamp" class="content-block">
        <h2 class="section-title">游学问答与朱砂集章</h2>
        <BuildingQuizStamp :building="building" />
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
.detail-content {
  position: relative;
  z-index: 5;
  max-width: 1140px;
  margin: 18px auto 0;
  padding: 0 24px;
}

.content-block {
  margin-top: 52px;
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
