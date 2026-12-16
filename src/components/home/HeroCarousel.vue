<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  slides: {
    type: Array,
    required: true
  },
  autoPlayMs: {
    type: Number,
    default: 6500
  }
})

const router = useRouter()
const currentIndex = ref(0)
const isPaused = ref(false)
let timer = null

const total = computed(() => props.slides.length)
const activeSlide = computed(() => props.slides[currentIndex.value] || props.slides[0])

function nextSlide() {
  if (!total.value) return
  currentIndex.value = (currentIndex.value + 1) % total.value
}

function prevSlide() {
  if (!total.value) return
  currentIndex.value = (currentIndex.value - 1 + total.value) % total.value
}

function goToSlide(index) {
  if (index === currentIndex.value) return
  currentIndex.value = index
  startTimer()
}

function enterBuilding(buildingId) {
  if (!buildingId) return
  router.push({ name: 'building-detail', params: { id: buildingId } })
}

function startTimer() {
  stopTimer()
  if (props.autoPlayMs <= 0 || total.value <= 1) return
  timer = setInterval(() => {
    if (!isPaused.value) nextSlide()
  }, props.autoPlayMs)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(startTimer)
onBeforeUnmount(stopTimer)
</script>

<template>
  <section
    class="hero-carousel"
    aria-label="中国古建筑实景首屏轮播"
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
  >
    <!-- 实景大图背景层（叠加交叉淡入 + 电影感微幅慢推镜） -->
    <div class="hero-media-stack">
      <div
        v-for="(slide, idx) in slides"
        :key="slide.id"
        :class="['hero-bg-layer', { active: idx === currentIndex }]"
        :style="!slide.image ? { background: slide.gradient } : undefined"
      >
        <img
          v-if="slide.image"
          :src="slide.image"
          :alt="`${slide.title} 实景照片`"
          class="hero-photo"
          :loading="idx === 0 ? 'eager' : 'lazy'"
        />
      </div>
      <!-- 左侧通透暗幕：既让文字清晰锐利，又保留右侧实景大图的明朗色彩 -->
      <div class="hero-scrim" aria-hidden="true" />
    </div>

    <!-- 文案与行动按钮层 -->
    <div class="hero-overlay">
      <Transition name="hero-text" mode="out-in">
        <div v-if="activeSlide" :key="activeSlide.id" class="hero-content">
          <div class="hero-meta-row">
            <span class="hero-index">
              {{ String(currentIndex + 1).padStart(2, '0') }} /
              {{ String(total).padStart(2, '0') }}
            </span>
            <span class="hero-eyebrow">{{ activeSlide.eyebrow }}</span>
          </div>

          <h1>{{ activeSlide.title }}</h1>
          <p class="hero-subtitle">{{ activeSlide.subtitle }}</p>
          <p class="hero-desc">{{ activeSlide.description }}</p>

          <div class="hero-actions">
            <button
              type="button"
              class="primary-cta"
              @click="enterBuilding(activeSlide.buildingId)"
            >
              步入建筑详览 →
            </button>
            <a href="#china-map-section" class="secondary-cta">
              浏览山河地图 ↓
            </a>
          </div>
        </div>
      </Transition>
    </div>

    <!-- 左右切换箭头 -->
    <button
      type="button"
      class="nav-arrow nav-prev"
      aria-label="上一张实景大图"
      @click="prevSlide"
    >
      ‹
    </button>
    <button
      type="button"
      class="nav-arrow nav-next"
      aria-label="下一张实景大图"
      @click="nextSlide"
    >
      ›
    </button>

    <!-- 底部实景缩略图与进度切换条 -->
    <div class="hero-thumb-bar" role="tablist" aria-label="精选古建切换">
      <button
        v-for="(slide, idx) in slides"
        :key="slide.id"
        type="button"
        :class="['thumb-item', { active: idx === currentIndex }]"
        :aria-selected="idx === currentIndex"
        @click="goToSlide(idx)"
      >
        <img
          v-if="slide.image"
          :src="slide.image"
          :alt="slide.title"
          class="thumb-img"
        />
        <span class="thumb-info">
          <small>{{ String(idx + 1).padStart(2, '0') }}</small>
          <strong>{{ slide.title }}</strong>
        </span>
        <span
          v-if="idx === currentIndex"
          class="thumb-progress"
          :style="{
            animationDuration: `${autoPlayMs}ms`,
            animationPlayState: isPaused ? 'paused' : 'running'
          }"
        />
      </button>
    </div>

    <!-- 底部三层水墨远山剪影：干干净净衔接下方宣纸区 -->
    <svg
      class="hero-mountain-divider"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 90 C180 32, 340 46, 520 74 C700 102, 880 26, 1080 56 C1240 80, 1340 44, 1440 62 L1440 120 L0 120 Z"
        fill="#f6f2ea"
        fill-opacity="0.24"
      />
      <path
        d="M0 100 C210 56, 390 88, 610 64 C820 40, 1020 92, 1230 62 C1330 48, 1395 66, 1440 76 L1440 120 L0 120 Z"
        fill="#f6f2ea"
        fill-opacity="0.55"
      />
      <path
        d="M0 110 C260 76, 480 106, 740 84 C980 64, 1210 104, 1440 84 L1440 120 L0 120 Z"
        fill="#f6f2ea"
      />
    </svg>
  </section>
</template>

<style scoped>
.hero-carousel {
  position: relative;
  width: 100%;
  height: clamp(580px, 84vh, 800px);
  overflow: hidden;
  background: #1b1714;
  display: flex;
  align-items: center;
}

.hero-media-stack {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero-bg-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.9s ease;
  overflow: hidden;
}

.hero-bg-layer.active {
  opacity: 1;
  z-index: 1;
}

.hero-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
  transform: scale(1);
  will-change: transform;
}

.hero-bg-layer.active .hero-photo {
  animation: kenBurnsZoom 7.5s ease-out forwards;
}

@keyframes kenBurnsZoom {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.075);
  }
}

.hero-scrim {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
      102deg,
      rgba(16, 13, 11, 0.82) 0%,
      rgba(16, 13, 11, 0.52) 44%,
      rgba(16, 13, 11, 0.14) 76%,
      rgba(16, 13, 11, 0.34) 100%
    ),
    linear-gradient(
      to top,
      rgba(16, 13, 11, 0.72) 0%,
      rgba(16, 13, 11, 0.18) 32%,
      rgba(16, 13, 11, 0) 60%
    );
}

.hero-overlay {
  position: relative;
  z-index: 4;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 88px 72px;
}

.hero-content {
  max-width: 580px;
  color: #f8f4ec;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.42);
}

.hero-meta-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.hero-index {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #f0cf8e;
}

.hero-eyebrow {
  display: inline-block;
  font-size: 12px;
  letter-spacing: 3.5px;
  color: #f0cf8e;
  border: 1px solid rgba(240, 207, 142, 0.45);
  background: rgba(16, 13, 11, 0.32);
  backdrop-filter: blur(4px);
  padding: 4px 12px;
  border-radius: 2px;
}

.hero-content h1 {
  font-size: clamp(42px, 5.4vw, 66px);
  letter-spacing: 10px;
  line-height: 1.15;
  margin-bottom: 14px;
}

.hero-subtitle {
  font-size: clamp(18px, 2vw, 23px);
  color: rgba(248, 244, 236, 0.94);
  letter-spacing: 2px;
  margin-bottom: 14px;
}

.hero-desc {
  font-size: 15px;
  color: rgba(248, 244, 236, 0.84);
  margin-bottom: 30px;
  line-height: 1.9;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.primary-cta {
  padding: 13px 28px;
  background: var(--color-primary);
  color: #f8f4ec;
  border: 1px solid rgba(240, 207, 142, 0.4);
  border-radius: var(--radius-sm);
  font-size: 15px;
  letter-spacing: 1.5px;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  transition: background 0.2s, transform 0.2s;
}

.primary-cta:hover {
  background: var(--color-primary-hover);
  transform: translateY(-2px);
}

.secondary-cta {
  padding: 13px 24px;
  background: rgba(20, 16, 13, 0.42);
  backdrop-filter: blur(6px);
  color: #f8f4ec;
  border: 1px solid rgba(248, 244, 236, 0.45);
  border-radius: var(--radius-sm);
  font-size: 15px;
  text-decoration: none;
  letter-spacing: 1.5px;
  transition: background 0.2s, border-color 0.2s;
}

.secondary-cta:hover {
  background: rgba(248, 244, 236, 0.2);
  border-color: #f0cf8e;
}

.nav-arrow {
  position: absolute;
  top: 46%;
  transform: translateY(-50%);
  z-index: 6;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid rgba(246, 242, 234, 0.38);
  background: rgba(18, 15, 12, 0.42);
  backdrop-filter: blur(6px);
  color: #f6f2ea;
  font-size: 32px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
}

.nav-arrow:hover {
  background: rgba(140, 45, 25, 0.88);
  border-color: #f0cf8e;
  transform: translateY(-50%) scale(1.06);
}

.nav-prev {
  left: 24px;
}

.nav-next {
  right: 24px;
}

/* 底部实景缩略图与进度条选择器 */
.hero-thumb-bar {
  position: absolute;
  left: 50%;
  bottom: clamp(58px, 8vw, 96px);
  transform: translateX(-50%);
  z-index: 6;
  display: flex;
  gap: 12px;
  max-width: calc(100% - 48px);
  overflow-x: auto;
  padding: 4px;
}

.thumb-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 6px;
  background: rgba(18, 15, 12, 0.56);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(246, 242, 234, 0.24);
  border-radius: 4px;
  color: rgba(246, 242, 234, 0.8);
  cursor: pointer;
  overflow: hidden;
  white-space: nowrap;
  transition: all 0.25s ease;
}

.thumb-item:hover {
  border-color: rgba(240, 207, 142, 0.65);
  color: #fff;
}

.thumb-item.active {
  background: rgba(26, 20, 16, 0.84);
  border-color: #e6c380;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
}

.thumb-img {
  width: 52px;
  height: 34px;
  object-fit: cover;
  border-radius: 2px;
  flex-shrink: 0;
}

.thumb-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.25;
}

.thumb-info small {
  font-size: 10px;
  color: #e6c380;
  letter-spacing: 1px;
}

.thumb-info strong {
  font-size: 13px;
  letter-spacing: 1.5px;
}

.thumb-progress {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  background: #e6c380;
  animation-name: progressFill;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

@keyframes progressFill {
  from {
    width: 0%;
  }
  to {
    width: 100%;
  }
}

.hero-mountain-divider {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: clamp(56px, 7vw, 96px);
  z-index: 5;
  pointer-events: none;
  display: block;
}

/* 文案进出场动画 */
.hero-text-enter-active,
.hero-text-leave-active {
  transition: opacity 0.42s ease, transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-text-enter-from {
  opacity: 0;
  transform: translateY(14px);
}

.hero-text-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 820px) {
  .hero-carousel {
    height: clamp(560px, 86vh, 720px);
  }

  .hero-overlay {
    padding: 0 28px 96px;
  }

  .nav-arrow {
    width: 40px;
    height: 40px;
    font-size: 24px;
  }

  .nav-prev {
    left: 10px;
  }

  .nav-next {
    right: 10px;
  }

  .thumb-img {
    width: 38px;
    height: 26px;
  }
}
</style>
