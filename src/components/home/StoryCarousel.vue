<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  slides: {
    type: Array,
    required: true
  }
})

const router = useRouter()
const currentIndex = ref(0)
const direction = ref('next') // 'next' | 'prev'，控制左右滑动方向

const total = computed(() => props.slides.length)

const activeSlide = computed(() => props.slides[currentIndex.value] || props.slides[0])

const prevPreviewSlide = computed(() => {
  if (total.value <= 1) return null
  return props.slides[(currentIndex.value - 1 + total.value) % total.value]
})

const nextPreviewSlide = computed(() => {
  if (total.value <= 1) return null
  return props.slides[(currentIndex.value + 1) % total.value]
})

const visualTransitionName = computed(() =>
  direction.value === 'next' ? 'slide-next' : 'slide-prev'
)

const captionTransitionName = computed(() =>
  direction.value === 'next' ? 'text-next' : 'text-prev'
)

function prevSlide() {
  if (!total.value) return
  direction.value = 'prev'
  currentIndex.value = (currentIndex.value - 1 + total.value) % total.value
}

function nextSlide() {
  if (!total.value) return
  direction.value = 'next'
  currentIndex.value = (currentIndex.value + 1) % total.value
}

function goToSlide(index) {
  if (index === currentIndex.value) return
  direction.value = index > currentIndex.value ? 'next' : 'prev'
  currentIndex.value = index
}

function goToRelatedBuilding(id) {
  if (!id) return
  router.push({ name: 'building-detail', params: { id } })
}

function handleKeydown(event) {
  const tag = event.target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  if (event.key === 'ArrowLeft') prevSlide()
  else if (event.key === 'ArrowRight') nextSlide()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <section class="story-gallery" aria-label="古建筑全景图文轮播">
    <!-- 全宽三联全景画廊舞台 -->
    <div class="panoramic-stage">
      <!-- 左侧上一张窥视预览（与中央主图完全一致的双向滑动+缩放动画） -->
      <div class="peek-slot peek-slot-left">
        <Transition :name="visualTransitionName">
          <button
            v-if="prevPreviewSlide"
            :key="prevPreviewSlide.id"
            type="button"
            class="peek-panel"
            :style="
              prevPreviewSlide.image
                ? { backgroundImage: `url(${prevPreviewSlide.image})` }
                : { background: prevPreviewSlide.gradient }
            "
            :aria-label="`切换到上一张：${prevPreviewSlide.title}`"
            @click="prevSlide"
          >
            <span v-if="!prevPreviewSlide.image" class="peek-label">{{ prevPreviewSlide.watermark }}</span>
          </button>
        </Transition>
      </div>

      <!-- 中央阔幅主展画（双向滑动 + 景深缩放动画） -->
      <div class="center-stage">
        <div class="visual-viewport">
          <Transition :name="visualTransitionName">
            <div
              v-if="activeSlide"
              :key="activeSlide.id"
              class="hero-visual"
              :style="
                activeSlide.image
                  ? { backgroundImage: `url(${activeSlide.image})` }
                  : { background: activeSlide.gradient }
              "
            >
              <div class="visual-vignette" aria-hidden="true" />

              <span class="visual-counter">
                {{ String(currentIndex + 1).padStart(2, '0') }}
                <small>/ {{ String(total).padStart(2, '0') }}</small>
              </span>

              <span v-if="!activeSlide.image" class="visual-watermark">
                {{ activeSlide.watermark }}
              </span>

              <span v-if="!activeSlide.image" class="visual-hint">
                可在 src/data/homeSlides.js 填入高清实景图路径
              </span>
            </div>
          </Transition>
        </div>

        <!-- 悬浮在主图左右两侧的大号切换箭头 -->
        <button
          type="button"
          class="stage-arrow arrow-left"
          aria-label="上一张图片与说明"
          @click="prevSlide"
        >
          ‹
        </button>
        <button
          type="button"
          class="stage-arrow arrow-right"
          aria-label="下一张图片与说明"
          @click="nextSlide"
        >
          ›
        </button>
      </div>

      <!-- 右侧下一张窥视预览（与中央主图完全一致的双向滑动+缩放动画） -->
      <div class="peek-slot peek-slot-right">
        <Transition :name="visualTransitionName">
          <button
            v-if="nextPreviewSlide"
            :key="nextPreviewSlide.id"
            type="button"
            class="peek-panel"
            :style="
              nextPreviewSlide.image
                ? { backgroundImage: `url(${nextPreviewSlide.image})` }
                : { background: nextPreviewSlide.gradient }
            "
            :aria-label="`切换到下一张：${nextPreviewSlide.title}`"
            @click="nextSlide"
          >
            <span v-if="!nextPreviewSlide.image" class="peek-label">{{ nextPreviewSlide.watermark }}</span>
          </button>
        </Transition>
      </div>
    </div>

    <!-- 图片下方：与主图等宽的开放式双栏文字解说区（随左右箭头同步方向滑动） -->
    <div class="editorial-caption">
      <div class="editorial-viewport">
        <Transition :name="captionTransitionName" mode="out-in">
          <div v-if="activeSlide" :key="activeSlide.id" class="editorial-grid">
            <div class="editorial-head">
              <span class="editorial-tag">{{ activeSlide.tag }}</span>
              <h3>{{ activeSlide.title }}</h3>
              <div class="editorial-progress">
                <button
                  v-for="(slide, idx) in slides"
                  :key="slide.id"
                  type="button"
                  :class="['progress-bar', { active: idx === currentIndex }]"
                  :aria-label="`切换到第 ${idx + 1} 项：${slide.title}`"
                  @click="goToSlide(idx)"
                />
              </div>
            </div>

            <div class="editorial-body">
              <p class="editorial-text">{{ activeSlide.caption }}</p>
              <div class="editorial-actions">
                <span class="keyboard-tip">点击左右箭头或按 ← / → 键切换赏析</span>
                <button
                  v-if="activeSlide.relatedBuildingId"
                  type="button"
                  class="related-cta"
                  @click="goToRelatedBuilding(activeSlide.relatedBuildingId)"
                >
                  {{ activeSlide.relatedLabel || '深入探访关联建筑 →' }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story-gallery {
  position: relative;
  width: 100%;
  padding: 12px 0 92px;
  background: transparent;
  overflow: hidden;
}

/* 三联全屏展画舞台 */
.panoramic-stage {
  position: relative;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(48px, 1fr) minmax(0, min(74vw, 1180px)) minmax(48px, 1fr);
  align-items: center;
  gap: clamp(16px, 2vw, 32px);
}

.peek-slot {
  position: relative;
  width: 100%;
  height: clamp(320px, 46vh, 480px);
  overflow: hidden;
  opacity: 0.44;
  filter: saturate(0.75);
  background: #231d19;
  transition: opacity 0.3s ease;
}

.peek-slot:hover {
  opacity: 0.76;
}

.peek-slot-left {
  border-radius: 0 6px 6px 0;
}

.peek-slot-right {
  border-radius: 6px 0 0 6px;
}

.peek-panel {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: none;
  padding: 0;
  cursor: pointer;
  background-size: cover;
  background-position: center;
  will-change: transform, opacity;
}

.peek-label {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(246, 242, 234, 0.32);
  font-size: 26px;
  letter-spacing: 8px;
  writing-mode: vertical-rl;
  user-select: none;
}

.center-stage {
  position: relative;
  width: 100%;
}

/* 独立视口容器，使进场与退场两张图可叠加同步滑动 */
.visual-viewport {
  position: relative;
  width: 100%;
  height: clamp(400px, 60vh, 600px);
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 26px 56px rgba(44, 38, 35, 0.16);
  background: #231d19;
}

.hero-visual {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: transform, opacity;
}

.visual-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at center,
    rgba(24, 18, 15, 0.04) 40%,
    rgba(24, 18, 15, 0.36) 100%
  );
  pointer-events: none;
}

.visual-counter {
  position: absolute;
  top: 24px;
  left: 28px;
  z-index: 2;
  color: #f6f2ea;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 3px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
}

.visual-counter small {
  font-size: 14px;
  font-weight: 400;
  opacity: 0.7;
  margin-left: 4px;
}

.visual-watermark {
  position: relative;
  z-index: 2;
  color: rgba(246, 242, 234, 0.28);
  font-size: clamp(42px, 6vw, 76px);
  letter-spacing: 22px;
  user-select: none;
}

.visual-hint {
  position: absolute;
  bottom: 20px;
  z-index: 2;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(246, 242, 234, 0.65);
}

/* 大号悬浮左右切换箭头 */
.stage-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 5;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 1px solid rgba(246, 242, 234, 0.45);
  background: rgba(22, 33, 39, 0.62);
  backdrop-filter: blur(8px);
  color: #f6f2ea;
  font-size: 36px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
  transition: all 0.22s ease;
}

.stage-arrow:hover {
  background: var(--color-primary);
  border-color: #f0cf8e;
  transform: translateY(-50%) scale(1.08);
}

.arrow-left {
  left: -30px;
}

.arrow-right {
  right: -30px;
}

/* 图片下方：与主图等宽的开放式双栏解说区 */
.editorial-caption {
  max-width: min(74vw, 1180px);
  margin: 42px auto 0;
  padding: 0 8px;
}

.editorial-viewport {
  overflow: hidden;
}

.editorial-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.92fr) 1.38fr;
  gap: clamp(28px, 4vw, 64px);
  align-items: start;
  padding-top: 26px;
  border-top: 1px solid rgba(140, 45, 25, 0.25);
}

.editorial-tag {
  display: inline-block;
  font-size: 12px;
  letter-spacing: 4px;
  color: var(--color-primary);
  margin-bottom: 12px;
}

.editorial-head h3 {
  font-size: clamp(24px, 2.5vw, 32px);
  letter-spacing: 3px;
  line-height: 1.35;
  color: var(--color-ink);
  margin-bottom: 24px;
}

.editorial-progress {
  display: flex;
  gap: 8px;
}

.progress-bar {
  width: 28px;
  height: 4px;
  border: none;
  border-radius: 2px;
  background: rgba(133, 119, 107, 0.28);
  cursor: pointer;
  transition: width 0.25s ease, background 0.25s ease;
}

.progress-bar.active {
  width: 52px;
  background: var(--color-primary);
}

.editorial-text {
  font-size: 16px;
  line-height: 2.05;
  color: #3e3631;
  margin-bottom: 24px;
}

.editorial-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 18px;
  border-top: 1px dashed rgba(133, 119, 107, 0.3);
}

.keyboard-tip {
  font-size: 12px;
  color: var(--color-ink-light);
  letter-spacing: 1px;
}

.related-cta {
  padding: 9px 22px;
  background: transparent;
  border: 1px solid var(--color-primary);
  border-radius: 999px;
  color: var(--color-primary);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.related-cta:hover {
  background: var(--color-primary);
  color: #f6f2ea;
}

/* ====== 主图双向滑动 + 景深缩放切换动画 ====== */
.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition: transform 0.62s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.55s ease;
}

/* 点击右箭头：新图从右滑入，旧图向左缩放退场 */
.slide-next-enter-from {
  transform: translateX(100%) scale(1.04);
  opacity: 0.35;
}

.slide-next-leave-to {
  transform: translateX(-35%) scale(0.94);
  opacity: 0;
}

/* 点击左箭头：新图从左滑入，旧图向右缩放退场 */
.slide-prev-enter-from {
  transform: translateX(-100%) scale(1.04);
  opacity: 0.35;
}

.slide-prev-leave-to {
  transform: translateX(35%) scale(0.94);
  opacity: 0;
}

/* ====== 下方文字说明同步方向滑动动画 ====== */
.text-next-enter-active,
.text-next-leave-active,
.text-prev-enter-active,
.text-prev-leave-active {
  transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.32s ease;
}

.text-next-enter-from {
  opacity: 0;
  transform: translateX(44px);
}

.text-next-leave-to {
  opacity: 0;
  transform: translateX(-32px);
}

.text-prev-enter-from {
  opacity: 0;
  transform: translateX(-44px);
}

.text-prev-leave-to {
  opacity: 0;
  transform: translateX(32px);
}

@media (max-width: 960px) {
  .panoramic-stage {
    grid-template-columns: 1fr;
    padding: 0 20px;
  }

  .peek-slot {
    display: none;
  }

  .visual-viewport {
    height: clamp(300px, 48vh, 440px);
  }

  .stage-arrow {
    width: 46px;
    height: 46px;
    font-size: 28px;
  }

  .arrow-left {
    left: 12px;
  }

  .arrow-right {
    right: 12px;
  }

  .editorial-caption {
    max-width: 100%;
    padding: 0 24px;
  }

  .editorial-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }
}
</style>
