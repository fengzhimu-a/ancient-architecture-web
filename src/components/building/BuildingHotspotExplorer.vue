<script setup>
import { ref, computed, watch } from 'vue'
import { getHotspotsForBuilding } from '../../data/buildingHotspots'

const props = defineProps({
  building: {
    type: Object,
    required: true
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['back', 'toggle-favorite'])

const activePointId = ref('')
const lightboxOpen = ref(false)

const hotspotBundle = computed(() => getHotspotsForBuilding(props.building?.id))
const points = computed(() => hotspotBundle.value?.points || [])
const poem = computed(() => hotspotBundle.value?.poem || '')

const activeIndex = computed(() =>
  points.value.findIndex((p) => p.id === activePointId.value)
)

const activePoint = computed(() =>
  activeIndex.value >= 0 ? points.value[activeIndex.value] : null
)

// 200% 超清预栅格化缩放算法：
// 容器物理尺寸为 200%×200%，全景时 scale(0.5)，放大 z 倍（<=2.0）时 scale(0.5*z <= 1.0)，
// 让浏览器全程向下采样原生 3K~4K 像素、彻底消除 GPU 拉伸模糊，同时自动边界钳位绝不露黑边。
const stageTransformStyle = computed(() => {
  if (!activePoint.value) {
    return { transform: 'translate3d(0%, 0%, 0) scale(0.5)' }
  }
  const z = Math.min(2.0, activePoint.value.zoom || 1.95)
  const s = 0.5 * z
  const maxShift = 25 * (z - 1)
  const rawTx = -(activePoint.value.x - 50) * s
  const rawTy = -(activePoint.value.y - 50) * s
  const tx = Math.max(-maxShift, Math.min(maxShift, rawTx))
  const ty = Math.max(-maxShift, Math.min(maxShift, rawTy))
  return {
    transform: `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${s.toFixed(4)})`
  }
})

// 反向缩放编号圆点（内部以 2x 基准 72px 渲染，总缩放 0.5*z*(1/z)=0.5 恒为锐利 36px）
const pinCounterScale = computed(() => {
  const z = activePoint.value ? Math.min(2.0, activePoint.value.zoom || 1.95) : 1
  return 1 / z
})

function selectPoint(id) {
  activePointId.value = activePointId.value === id ? '' : id
}

function resetOverview() {
  activePointId.value = ''
}

function handleBackdropClick() {
  if (activePoint.value) {
    resetOverview()
  }
}

function stepPoint(delta) {
  if (!points.value.length) return
  if (activeIndex.value < 0) {
    activePointId.value =
      delta > 0 ? points.value[0].id : points.value[points.value.length - 1].id
    return
  }
  const nextIdx =
    (activeIndex.value + delta + points.value.length) % points.value.length
  activePointId.value = points.value[nextIdx].id
}

watch(
  () => props.building?.id,
  () => {
    activePointId.value = ''
    lightboxOpen.value = false
  }
)
</script>

<template>
  <!-- 100% 全宽无界高清实景交互主视觉 -->
  <section
    class="borderless-explorer"
    :class="{ 'is-zoomed': Boolean(activePoint) }"
    :style="
      !building.cover
        ? { background: `linear-gradient(135deg, ${building.accentColor}, #1a1512)` }
        : undefined
    "
    aria-label="古建筑无界实景细部导览"
  >
    <!-- 可平滑推近放大与平移的高清实景舞台 -->
    <div
      class="photo-transform-layer"
      :style="stageTransformStyle"
      @click="handleBackdropClick"
    >
      <img
        v-if="building.cover"
        :src="building.cover"
        :alt="`${building.name} 高清实景摄影`"
        class="explorer-photo"
      />

      <!-- 局部推近时的古典金色圆形取景环 -->
      <div
        v-if="activePoint"
        class="focus-reticle"
        :style="{
          left: `${activePoint.x}%`,
          top: `${activePoint.y}%`,
          transform: `translate(-50%, -50%) scale(${pinCounterScale})`
        }"
        aria-hidden="true"
      />

      <!-- 精准锚定在建筑构造上的 ① ② ③ ④ 交互热点 -->
      <button
        v-for="(pt, idx) in points"
        :key="pt.id"
        type="button"
        :class="[
          'hotspot-pin',
          {
            active: activePointId === pt.id,
            dimmed: activePointId && activePointId !== pt.id
          }
        ]"
        :style="{
          left: `${pt.x}%`,
          top: `${pt.y}%`,
          transform: `translate(-50%, -50%) scale(${pinCounterScale})`
        }"
        :aria-label="`查看细部 ${idx + 1}：${pt.title}`"
        @click.stop="selectPoint(pt.id)"
      >
        <span class="pin-ring" />
        <span class="pin-num">{{ idx + 1 }}</span>
        <span class="pin-tooltip">{{ pt.title }}</span>
      </button>
    </div>

    <!-- 柔和上下护字暗角（不改变原图色彩，仅保证文字清晰） -->
    <div class="stage-scrim" aria-hidden="true" />

    <!-- 顶部无框悬浮操作栏 -->
    <div class="top-overlay-bar">
      <button type="button" class="glass-btn" @click="emit('back')">
        ← 返回首页
      </button>

      <div class="top-right-actions">
        <button
          v-if="activePoint"
          type="button"
          class="glass-btn gold-btn"
          @click="resetOverview"
        >
          ↺ 返回全景
        </button>

        <button
          v-if="building.cover"
          type="button"
          class="glass-btn"
          @click="lightboxOpen = true"
        >
          ⤢ 全屏原图
        </button>

        <button
          type="button"
          :class="['glass-btn', { 'is-fav': isFavorite }]"
          @click="emit('toggle-favorite')"
        >
          {{ isFavorite ? '★ 已收藏' : '☆ 收藏档案' }}
        </button>
      </div>
    </div>

    <!-- 全景态：左下无框大标题与诗句 + 右下 4 处细部快捷入口 -->
    <Transition name="fade-slide">
      <div v-if="!activePoint" class="overview-hud">
        <div class="hero-identity">
          <div class="meta-badges">
            <span>{{ building.category }}</span>
            <span>{{ building.dynasty }}</span>
            <span>{{ building.location }}</span>
          </div>
          <h1>{{ building.name }}</h1>
          <p class="subtitle">{{ building.subtitle }}</p>
          <p v-if="poem" class="hero-poem">{{ poem }}</p>
        </div>

        <div v-if="points.length" class="quick-hotspots">
          <div class="quick-head">
            <span class="quick-eyebrow">点击图中或下方编号，镜头推近赏析细节</span>
            <button type="button" class="start-tour-btn" @click="stepPoint(1)">
              开始导览 →
            </button>
          </div>
          <div class="quick-grid">
            <button
              v-for="(pt, idx) in points"
              :key="pt.id"
              type="button"
              class="quick-point-btn"
              @click="selectPoint(pt.id)"
            >
              <span class="quick-num">{{ idx + 1 }}</span>
              <span class="quick-text">
                <strong>{{ pt.title }}</strong>
                <small>{{ pt.tag }}</small>
              </span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 推近特写态：优雅悬浮在右侧的细部解说浮层（不遮挡中央放大细节） -->
    <Transition name="drawer-slide">
      <aside v-if="activePoint" class="focus-floating-card" @click.stop>
        <div class="card-top-row">
          <span class="card-index">
            0{{ activeIndex + 1 }} / 0{{ points.length }}
          </span>
          <span class="card-tag">{{ activePoint.tag }}</span>
          <button
            type="button"
            class="card-close"
            aria-label="返回全景"
            @click="resetOverview"
          >
            ×
          </button>
        </div>

        <h2>{{ activePoint.title }}</h2>
        <p class="card-detail">{{ activePoint.detail }}</p>

        <!-- 快速切换编号点 -->
        <div class="card-dots">
          <button
            v-for="(pt, idx) in points"
            :key="pt.id"
            type="button"
            :class="['dot-num', { active: pt.id === activePointId }]"
            @click="selectPoint(pt.id)"
          >
            {{ idx + 1 }}
          </button>
        </div>

        <div class="card-nav">
          <button type="button" class="nav-step" @click="stepPoint(-1)">
            ← 上一细部
          </button>
          <button type="button" class="nav-step primary" @click="stepPoint(1)">
            下一细部 →
          </button>
        </div>
      </aside>
    </Transition>

    <!-- 底部三层水墨远山剪影：与下方宣纸正文自然衔接 -->
    <svg
      class="explorer-mountain-edge"
      viewBox="0 0 1440 108"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 78 C220 26, 460 46, 700 72 C940 96, 1180 24, 1440 58 L1440 108 L0 108 Z"
        fill="#f6f2ea"
        fill-opacity="0.24"
      />
      <path
        d="M0 90 C280 54, 580 92, 920 62 C1150 42, 1320 74, 1440 70 L1440 108 L0 108 Z"
        fill="#f6f2ea"
        fill-opacity="0.58"
      />
      <path
        d="M0 98 C300 68, 620 100, 960 76 C1190 60, 1340 88, 1440 80 L1440 108 L0 108 Z"
        fill="#f6f2ea"
      />
    </svg>

    <!-- 全屏无遮挡高清原图灯箱 -->
    <Transition name="fade-slide">
      <div
        v-if="lightboxOpen && building.cover"
        class="lightbox-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`${building.name} 高清实景原图`"
        @click="lightboxOpen = false"
      >
        <button
          type="button"
          class="lightbox-close"
          aria-label="关闭大图"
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
          {{ building.name }} · {{ building.location }} · {{ building.structure }}（点击空白处关闭）
        </p>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.borderless-explorer {
  position: relative;
  width: 100%;
  height: clamp(600px, 86vh, 880px);
  overflow: hidden;
  background: #171411;
}

.borderless-explorer.is-zoomed .photo-transform-layer {
  cursor: zoom-out;
}

.photo-transform-layer {
  position: absolute;
  left: -50%;
  top: -50%;
  width: 200%;
  height: 200%;
  transform-origin: 50% 50%;
  transition: transform 0.82s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
  z-index: 1;
}

.explorer-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  image-rendering: auto;
}

/* 极克制的上下边缘渐变护字层，不干扰原图真实色彩 */
.stage-scrim {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(
      to bottom,
      rgba(15, 13, 11, 0.56) 0%,
      rgba(15, 13, 11, 0.14) 18%,
      rgba(15, 13, 11, 0) 42%,
      rgba(15, 13, 11, 0.25) 68%,
      rgba(15, 13, 11, 0.78) 100%
    );
  transition: opacity 0.45s ease;
}

.borderless-explorer.is-zoomed .stage-scrim {
  opacity: 0.45;
}

/* 推近时的古典金色取景环（2x 基准尺寸，经 0.5x 缩放后呈锐利 124px） */
.focus-reticle {
  position: absolute;
  width: 248px;
  height: 248px;
  border: 3px solid rgba(247, 223, 159, 0.88);
  border-radius: 50%;
  box-shadow: 0 0 0 44px rgba(247, 223, 159, 0.1),
    inset 0 0 48px rgba(247, 223, 159, 0.18);
  pointer-events: none;
  z-index: 2;
  transition: transform 0.82s cubic-bezier(0.22, 1, 0.36, 1);
}

/* 锚定在高清照片上的 ① ② ③ ④ 交互热点（2x 基准 72px，经 0.5x 后恒定锐利 36px） */
.hotspot-pin {
  position: absolute;
  z-index: 4;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: 4px solid #f7df9f;
  background: rgba(156, 46, 28, 0.9);
  color: #fff8ea;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16px 44px rgba(0, 0, 0, 0.45);
  transition: background 0.25s, border-color 0.25s, opacity 0.35s,
    transform 0.82s cubic-bezier(0.22, 1, 0.36, 1);
}

.hotspot-pin:hover,
.hotspot-pin.active {
  background: #e0b354;
  border-color: #fff8e2;
  color: #1b1510;
  z-index: 6;
}

.hotspot-pin.dimmed {
  opacity: 0.42;
}

.pin-ring {
  position: absolute;
  inset: -12px;
  border-radius: 50%;
  border: 3px solid rgba(247, 223, 159, 0.78);
  animation: pulseRing 2.2s ease-out infinite;
  pointer-events: none;
}

@keyframes pulseRing {
  0% {
    transform: scale(0.85);
    opacity: 0.92;
  }
  100% {
    transform: scale(1.7);
    opacity: 0;
  }
}

.pin-num {
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}

.pin-tooltip {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 20px);
  transform: translateX(-50%);
  padding: 10px 24px;
  background: rgba(16, 22, 26, 0.88);
  backdrop-filter: blur(6px);
  border: 2px solid rgba(240, 207, 142, 0.6);
  border-radius: 6px;
  color: #f8f2e6;
  font-size: 24px;
  letter-spacing: 2px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.hotspot-pin:hover .pin-tooltip {
  opacity: 1;
}

/* 顶部无框操作栏 */
.top-overlay-bar {
  position: absolute;
  top: clamp(20px, 3vh, 34px);
  left: clamp(20px, 4vw, 64px);
  right: clamp(20px, 4vw, 64px);
  z-index: 6;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  pointer-events: none;
}

.top-right-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.glass-btn {
  pointer-events: auto;
  padding: 8px 18px;
  background: rgba(16, 14, 12, 0.44);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(246, 242, 234, 0.36);
  border-radius: 999px;
  color: #f8f4ec;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.glass-btn:hover {
  background: rgba(156, 46, 28, 0.88);
  border-color: #f0cf8e;
}

.glass-btn.is-fav {
  background: rgba(156, 46, 28, 0.92);
  border-color: #f0cf8e;
}

.glass-btn.gold-btn {
  background: rgba(216, 178, 103, 0.92);
  border-color: #fff0c4;
  color: #1c1510;
  font-weight: 600;
}

.glass-btn.gold-btn:hover {
  background: #e9c578;
}

/* 全景态底部左右双区无框 HUD */
.overview-hud {
  position: absolute;
  left: clamp(20px, 4vw, 64px);
  right: clamp(20px, 4vw, 64px);
  bottom: clamp(68px, 8.5vw, 112px);
  z-index: 5;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  pointer-events: none;
}

.hero-identity {
  max-width: 560px;
  color: #f8f4ec;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.55);
}

.meta-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.meta-badges span {
  font-size: 12px;
  padding: 3px 11px;
  background: rgba(16, 14, 12, 0.42);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(240, 207, 142, 0.45);
  border-radius: 2px;
  letter-spacing: 1px;
  color: #f4e8d2;
}

.hero-identity h1 {
  font-size: clamp(40px, 5vw, 62px);
  letter-spacing: 10px;
  line-height: 1.15;
  margin-bottom: 10px;
}

.subtitle {
  font-size: clamp(16px, 1.7vw, 20px);
  color: rgba(248, 244, 236, 0.92);
  margin-bottom: 8px;
}

.hero-poem {
  font-size: 14px;
  color: #f0cf8e;
  letter-spacing: 2px;
}

/* 右下 4 处细部快捷推近入口 */
.quick-hotspots {
  pointer-events: auto;
  width: min(520px, 46vw);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quick-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.quick-eyebrow {
  font-size: 12px;
  color: rgba(248, 244, 236, 0.8);
  letter-spacing: 1px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
}

.start-tour-btn {
  padding: 5px 14px;
  background: rgba(156, 46, 28, 0.9);
  border: 1px solid rgba(240, 207, 142, 0.6);
  border-radius: 999px;
  color: #f8f4ec;
  font-size: 12px;
  letter-spacing: 1px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;
}

.start-tour-btn:hover {
  background: #b53621;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.quick-point-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(16, 15, 13, 0.56);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(240, 207, 142, 0.3);
  border-radius: 4px;
  color: #f8f4ec;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
}

.quick-point-btn:hover {
  background: rgba(156, 46, 28, 0.82);
  border-color: #f5d89e;
  transform: translateY(-2px);
}

.quick-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(240, 207, 142, 0.18);
  border: 1px solid #f0cf8e;
  color: #f7df9f;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.quick-text {
  min-width: 0;
}

.quick-text strong {
  display: block;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.quick-text small {
  display: block;
  font-size: 11px;
  color: rgba(240, 207, 142, 0.78);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 推近特写态：右侧无框质感悬浮解说卡 */
.focus-floating-card {
  position: absolute;
  right: clamp(20px, 4vw, 64px);
  bottom: clamp(78px, 9.5vw, 124px);
  z-index: 6;
  width: min(410px, calc(100% - 40px));
  padding: 24px 26px;
  background: rgba(16, 21, 24, 0.84);
  backdrop-filter: blur(12px);
  border-left: 3px solid #e0b354;
  border-radius: 4px;
  color: #f8f4ec;
  box-shadow: 0 24px 54px rgba(0, 0, 0, 0.48);
}

.card-top-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.card-index {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #f0cf8e;
}

.card-tag {
  font-size: 11px;
  padding: 2px 8px;
  background: rgba(240, 207, 142, 0.14);
  border: 1px solid rgba(240, 207, 142, 0.35);
  border-radius: 2px;
  color: #f4dfb1;
}

.card-close {
  margin-left: auto;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #f8f4ec;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.card-close:hover {
  background: rgba(156, 46, 28, 0.9);
}

.focus-floating-card h2 {
  font-size: 22px;
  letter-spacing: 2px;
  line-height: 1.35;
  margin-bottom: 12px;
  color: #fff;
}

.card-detail {
  font-size: 14px;
  line-height: 1.9;
  color: rgba(248, 244, 236, 0.86);
  margin-bottom: 18px;
}

.card-dots {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.dot-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(240, 207, 142, 0.35);
  background: transparent;
  color: rgba(248, 244, 236, 0.78);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.dot-num.active,
.dot-num:hover {
  background: #e0b354;
  border-color: #fff2cc;
  color: #1b1510;
  font-weight: 700;
}

.card-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.nav-step {
  padding: 9px 14px;
  border-radius: 3px;
  border: 1px solid rgba(240, 207, 142, 0.35);
  background: rgba(255, 255, 255, 0.08);
  color: #f8f4ec;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-step:hover {
  background: rgba(255, 255, 255, 0.16);
}

.nav-step.primary {
  background: #9c2e1c;
  border-color: rgba(240, 207, 142, 0.55);
  font-weight: 600;
}

.nav-step.primary:hover {
  background: #b53621;
}

/* 底部三层水墨远山剪影 */
.explorer-mountain-edge {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: clamp(50px, 6vw, 88px);
  z-index: 4;
  pointer-events: none;
  display: block;
}

/* 全屏原图灯箱 */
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
  max-width: min(92vw, 1380px);
  max-height: 82vh;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
  cursor: default;
}

.lightbox-caption {
  font-size: 14px;
  color: rgba(246, 242, 234, 0.78);
  letter-spacing: 1px;
}

/* 过渡动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.32s ease, transform 0.32s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: opacity 0.35s ease, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
  transform: translateX(28px);
}

@media (max-width: 960px) {
  .borderless-explorer {
    height: clamp(580px, 84vh, 760px);
  }

  .overview-hud {
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
  }

  .quick-hotspots {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .quick-grid {
    grid-template-columns: 1fr;
  }

  .focus-floating-card {
    left: 16px;
    right: 16px;
    width: auto;
    padding: 18px;
  }
}
</style>
