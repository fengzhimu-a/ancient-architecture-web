<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { createChinaMapScene } from '../../utils/createChinaMapScene'
import BuildingIcon from './BuildingIcon.vue'

const props = defineProps({
  buildings: {
    type: Array,
    required: true
  }
})

const router = useRouter()
const canvasRef = ref(null)

const loading = ref(true)
const errorMessage = ref('')
const perspective = ref('tilted')
const showProvinceNames = ref(true)
const markerLabels = ref([])
const provinceLabels = ref([])
const activeRegion = ref(null)

let mapController = null

/** 针对华北密集古建群（北京/山西/河北）微调名牌引线偏移，杜绝牌面互遮 */
const PIN_SCREEN_OFFSETS = {
  taihedian: { dx: 26, dy: -16 },
  'yingxian-muta': { dx: -36, dy: -8 },
  zhaozhouqiao: { dx: 32, dy: 12 },
  zhuozhengyuan: { dx: 18, dy: -6 },
  yueyanglou: { dx: 0, dy: -8 },
  budalagong: { dx: 0, dy: -10 }
}

const positionedMarkers = computed(() =>
  markerLabels.value.map((marker) => {
    const offset = PIN_SCREEN_OFFSETS[marker.id] || { dx: 0, dy: -8 }
    return {
      ...marker,
      pinX: marker.x + offset.dx,
      pinY: marker.y + offset.dy
    }
  })
)

/** 过滤紧邻古建名牌下方被遮挡的省名，保证舆图清爽可读 */
const visibleProvinceLabels = computed(() => {
  if (!showProvinceNames.value) return []
  return provinceLabels.value.filter((prov) => {
    if (!prov.visible) return false
    // 选中或悬停该省时始终清晰展现
    if (prov.selected || prov.hovered) return true
    // 避让与古建名牌重叠的近距省名
    const occluded = positionedMarkers.value.some((m) => {
      if (!m.visible) return false
      return Math.abs(prov.x - m.pinX) < 58 && Math.abs(prov.y - (m.pinY - 18)) < 26
    })
    return !occluded
  })
})

const regionBuildings = computed(() => {
  if (!activeRegion.value) return []
  return props.buildings.filter(
    (item) => item.regionCode === activeRegion.value.code
  )
})

function goToBuilding(building) {
  if (!building?.id) return
  router.push({ name: 'building-detail', params: { id: building.id } })
}

function handleSwitchPerspective(mode) {
  perspective.value = mode
  mapController?.setPerspective(mode)
}

function handleReset() {
  perspective.value = 'tilted'
  activeRegion.value = null
  mapController?.resetView()
}

function handlePinHover(buildingId) {
  mapController?.setHovered(buildingId)
}

function handleProvinceLabelClick(prov) {
  activeRegion.value = { code: prov.code, name: prov.name }
  mapController?.setRegion(prov.code)
}

function handleProvinceHover(regionCode) {
  mapController?.setHoveredRegion(regionCode)
}

function closeRegionPanel() {
  activeRegion.value = null
  mapController?.setRegion('')
}

onMounted(async () => {
  if (!canvasRef.value) return
  try {
    mapController = await createChinaMapScene(canvasRef.value, props.buildings, {
      enableZoom: false,
      autoDrift: true,
      onMarkersUpdate(positions) {
        markerLabels.value = positions
      },
      onProvincesUpdate(positions) {
        provinceLabels.value = positions
      },
      onBuildingSelect(building) {
        goToBuilding(building)
      },
      onRegionSelect(regionInfo) {
        activeRegion.value = regionInfo
      }
    })
    loading.value = false
  } catch (err) {
    loading.value = false
    errorMessage.value =
      err instanceof Error ? err.message : '2.5D 地图初始化失败'
  }
})

onBeforeUnmount(() => {
  mapController?.dispose()
  mapController = null
})
</script>

<template>
  <!-- 无边框、全屏通栏 2.5D 松烟黛青展陈画幅（上下采用水墨层峦剪影过渡） -->
  <section class="china-map-stage">
    <!-- 顶部水墨远山剪影：从宣纸底色优雅入画 -->
    <svg
      class="mountain-edge edge-top"
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 0 L1440 0 L1440 52 C1280 86, 1110 24, 920 56 C730 88, 540 22, 340 58 C190 84, 80 54, 0 40 Z"
        fill="#f6f2ea"
        fill-opacity="0.22"
      />
      <path
        d="M0 0 L1440 0 L1440 34 C1240 62, 1050 18, 840 42 C620 68, 430 14, 220 44 C120 58, 50 38, 0 28 Z"
        fill="#f6f2ea"
        fill-opacity="0.55"
      />
      <path
        d="M0 0 L1440 0 L1440 18 C1180 44, 960 10, 720 30 C480 50, 260 12, 0 22 Z"
        fill="#f6f2ea"
      />
    </svg>

    <!-- WebGL 画布铺满整个视口宽度 -->
    <canvas
      ref="canvasRef"
      class="map-canvas"
      role="img"
      aria-label="2.5D 中国古建筑山河沙盘，展示清晰省级轮廓与省名，点击古建微缩地标可直接步入介绍页"
    />

    <!-- 载入态 -->
    <div v-if="loading && !errorMessage" class="map-overlay-state">
      <span class="stamp">舆</span>
      <strong>山河沙盘展卷中…</strong>
      <p>正在生成中国省级浮雕、轮廓线与古建坐标</p>
    </div>

    <!-- 降级提示 -->
    <div v-if="errorMessage" class="map-overlay-state is-error">
      <strong>地图暂时无法渲染</strong>
      <p>{{ errorMessage }}，你也可以点击下方快捷入口直达各建筑介绍页：</p>
      <div class="fallback-links">
        <button
          v-for="item in buildings"
          :key="item.id"
          type="button"
          class="fallback-btn"
          @click="goToBuilding(item)"
        >
          {{ item.name }}（{{ item.region }}）
        </button>
      </div>
    </div>

    <!-- 34 省古风舆图省名标注层（超清宋体，与古建名牌智能避让） -->
    <div
      v-if="!loading && !errorMessage && showProvinceNames"
      class="province-labels-layer"
      aria-label="各省行政区名称标注"
    >
      <button
        v-for="prov in visibleProvinceLabels"
        :key="prov.code"
        type="button"
        :class="[
          'province-name-tag',
          {
            'has-heritage': prov.hasBuilding,
            'is-hovered': prov.hovered,
            'is-selected': prov.selected
          }
        ]"
        :style="{
          left: `${prov.x}px`,
          top: `${prov.y}px`
        }"
        @mouseenter="handleProvinceHover(prov.code)"
        @mouseleave="handleProvinceHover('')"
        @click="handleProvinceLabelClick(prov)"
      >
        {{ prov.shortName }}
      </button>
    </div>

    <!-- 悬浮古建筑博物馆徽章名牌（带细金锚点与华北防重叠错位） -->
    <template v-if="!loading && !errorMessage">
      <button
        v-for="marker in positionedMarkers"
        v-show="marker.visible"
        :key="marker.id"
        type="button"
        :class="['map-pin-label', { 'is-hovered': marker.hovered }]"
        :style="{
          left: `${marker.pinX}px`,
          top: `${marker.pinY}px`
        }"
        :title="`点击步入 ${marker.building.name} 详细介绍页`"
        @mouseenter="handlePinHover(marker.id)"
        @mouseleave="handlePinHover('')"
        @click="goToBuilding(marker.building)"
      >
        <span class="pin-emblem">
          <BuildingIcon :building="marker.building" class="pin-pavilion-icon" />
        </span>
        <span class="pin-content">
          <strong class="pin-name">{{ marker.building.name }}</strong>
          <small class="pin-region">{{ marker.building.region }}</small>
        </span>
        <span class="pin-arrow" aria-hidden="true">↗</span>
      </button>
    </template>

    <!-- 左上角无框大气标题 -->
    <header class="map-plaque">
      <span class="plaque-eyebrow">CHINA HERITAGE ATLAS · 2.5D RELIEF</span>
      <h3>山河营造舆图</h3>
      <p>
        收录 <strong>{{ buildings.length }}</strong> 处传世古建 · 拖拽旋转视角，点击省份或地标探索详情
      </p>
    </header>

    <!-- 右上角视角与省名显隐控制栏 -->
    <div class="map-controls">
      <button
        type="button"
        :class="{ active: perspective === 'tilted' }"
        @click="handleSwitchPerspective('tilted')"
      >
        立体俯瞰
      </button>
      <button
        type="button"
        :class="{ active: perspective === 'top' }"
        @click="handleSwitchPerspective('top')"
      >
        正视全图
      </button>
      <button
        type="button"
        :class="{ active: showProvinceNames }"
        @click="showProvinceNames = !showProvinceNames"
      >
        省名：{{ showProvinceNames ? '显' : '隐' }}
      </button>
      <button type="button" @click="handleReset">归位</button>
    </div>

    <!-- 点击省份后弹出的地区档案抽屉 -->
    <aside v-if="activeRegion" class="region-drawer">
      <div class="drawer-head">
        <div>
          <span class="drawer-eyebrow">省级区域档案</span>
          <h4>{{ activeRegion.name }}</h4>
        </div>
        <button
          type="button"
          class="close-btn"
          aria-label="关闭地区面板"
          @click="closeRegionPanel"
        >
          ×
        </button>
      </div>

      <div v-if="regionBuildings.length" class="drawer-list">
        <button
          v-for="item in regionBuildings"
          :key="item.id"
          type="button"
          class="drawer-item"
          @click="goToBuilding(item)"
        >
          <span class="drawer-item-left">
            <BuildingIcon :building="item" class="drawer-icon" />
            <span>
              <strong>{{ item.name }}</strong>
              <small>{{ item.dynasty }} · {{ item.category }}</small>
            </span>
          </span>
          <span class="drawer-go">步入 →</span>
        </button>
      </div>
      <p v-else class="drawer-empty">
        该省暂未收录古建筑，可在 <code>src/data/buildings.js</code> 中继续扩充条目。
      </p>
    </aside>

    <!-- 底部渐隐过渡条：快捷跳转（同步展示升级版双色徽章图标）+ 说明脚注 -->
    <div class="map-bottom-bar">
      <div class="dock-chips">
        <button
          v-for="item in buildings"
          :key="item.id"
          type="button"
          class="quick-chip"
          @mouseenter="handlePinHover(item.id)"
          @mouseleave="handlePinHover('')"
          @click="goToBuilding(item)"
        >
          <BuildingIcon :building="item" class="chip-icon" />
          {{ item.name }}
          <small>{{ item.region }}</small>
        </button>
      </div>
      <p class="map-footnote">
        省级轮廓为教学演示示意（保留全部 35 个行政与边界要素） · 建筑点位为概略定位
      </p>
    </div>

    <!-- 底部水墨远山剪影：清透衔接回下方宣纸区 -->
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
.china-map-stage {
  position: relative;
  width: 100%;
  height: clamp(720px, 94vh, 960px);
  overflow: hidden;
  background: radial-gradient(
    ellipse at 50% 48%,
    #253740 0%,
    #18252c 54%,
    #111a1f 100%
  );
}

/* 上下三层水墨远山剪影 */
.mountain-edge {
  position: absolute;
  left: 0;
  right: 0;
  width: 100%;
  height: clamp(64px, 7.5vw, 102px);
  z-index: 5;
  pointer-events: none;
  display: block;
}

.edge-top {
  top: -1px;
}

.edge-bottom {
  bottom: -1px;
}

.map-canvas {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: pan-y;
}

.map-overlay-state {
  position: absolute;
  inset: 0;
  z-index: 8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(18, 15, 12, 0.92);
  color: #efe7d8;
  text-align: center;
  padding: 24px;
}

.stamp {
  width: 48px;
  height: 48px;
  border-radius: 4px;
  background: #a5301d;
  color: #f6f2ea;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
}

.fallback-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
}

.fallback-btn {
  padding: 8px 16px;
  background: #9c2e1c;
  color: #f6f2ea;
  border: none;
  border-radius: 2px;
  cursor: pointer;
}

/* 34 省古风舆图省名标注层 */
.province-labels-layer {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  overflow: hidden;
}

.province-name-tag {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: auto;
  background: transparent;
  border: none;
  padding: 2px 5px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1.4px;
  color: rgba(54, 42, 32, 0.84);
  text-shadow:
    0 0 4px rgba(247, 241, 228, 0.96),
    0 0 8px rgba(247, 241, 228, 0.88),
    0 1px 1px rgba(247, 241, 228, 0.95);
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: color 0.2s ease, transform 0.2s ease, opacity 0.2s ease;
}

.province-name-tag.has-heritage {
  color: rgba(112, 42, 24, 0.92);
  font-weight: 700;
}

.province-name-tag:hover,
.province-name-tag.is-hovered {
  color: #8c2d19;
  transform: translate(-50%, -54%) scale(1.12);
  z-index: 3;
}

.province-name-tag.is-selected {
  color: #fff6e5;
  text-shadow: 0 1px 6px rgba(40, 14, 8, 0.9);
  background: rgba(140, 45, 25, 0.86);
  border-radius: 2px;
  padding: 2px 7px;
  z-index: 3;
}

/* 悬浮古建博物馆徽章名牌 */
.map-pin-label {
  position: absolute;
  transform: translate(-50%, -118%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px 5px 5px;
  background: rgba(17, 27, 33, 0.9);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(232, 196, 120, 0.68);
  border-radius: 999px;
  color: #f6eee0;
  white-space: nowrap;
  cursor: pointer;
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 240, 206, 0.14);
  transition:
    transform 0.22s ease,
    background 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease;
}

/* 底部小金尖尾，明确指示下方地标 */
.map-pin-label::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: 9px;
  height: 9px;
  transform: translateX(-50%) rotate(45deg);
  background: rgba(17, 27, 33, 0.92);
  border-right: 1px solid rgba(232, 196, 120, 0.68);
  border-bottom: 1px solid rgba(232, 196, 120, 0.68);
  transition: background 0.22s ease, border-color 0.22s ease;
}

.map-pin-label:hover,
.map-pin-label.is-hovered {
  transform: translate(-50%, -132%) scale(1.06);
  background: rgba(142, 42, 26, 0.96);
  border-color: #f8de9f;
  box-shadow: 0 14px 30px rgba(140, 45, 25, 0.45);
  z-index: 7;
}

.map-pin-label:hover::after,
.map-pin-label.is-hovered::after {
  background: rgba(142, 42, 26, 0.96);
  border-color: #f8de9f;
}

.pin-emblem {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 35% 30%, #2a3e48, #142026);
  border: 1px solid rgba(236, 200, 124, 0.65);
  flex-shrink: 0;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.map-pin-label:hover .pin-emblem,
.map-pin-label.is-hovered .pin-emblem {
  background: radial-gradient(circle at 35% 30%, #7d2216, #4d130b);
  border-color: #fce5ae;
}

.pin-pavilion-icon {
  width: 22px;
  height: 22px;
  color: #f0cc7f;
  --icon-accent: #e06149;
  --icon-water: #7ad0d4;
  --icon-hole: #162228;
}

.map-pin-label:hover .pin-pavilion-icon,
.map-pin-label.is-hovered .pin-pavilion-icon {
  color: #fff4d6;
  --icon-accent: #ffbf75;
  --icon-hole: #5a180f;
}

.pin-content {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
}

.pin-name {
  font-size: 13.5px;
  letter-spacing: 1px;
  font-weight: 600;
}

.pin-region {
  font-size: 11px;
  color: rgba(235, 214, 174, 0.78);
}

.pin-arrow {
  font-size: 11.5px;
  color: #e6c380;
}

/* 左上角无框开放式标题 */
.map-plaque {
  position: absolute;
  top: clamp(92px, 11vh, 128px);
  left: clamp(24px, 4.5vw, 72px);
  z-index: 6;
  color: #f4ecdd;
  pointer-events: none;
  text-shadow: 0 4px 18px rgba(0, 0, 0, 0.55);
}

.plaque-eyebrow {
  display: block;
  font-size: 11px;
  letter-spacing: 4px;
  color: #d8b574;
  margin-bottom: 6px;
}

.map-plaque h3 {
  font-size: clamp(26px, 2.8vw, 36px);
  letter-spacing: 8px;
  margin-bottom: 6px;
  font-weight: 700;
}

.map-plaque p {
  font-size: 13px;
  color: rgba(244, 236, 221, 0.76);
  letter-spacing: 1px;
}

.map-plaque strong {
  color: #f0cf8e;
}

/* 右上角轻量化视角控制栏 */
.map-controls {
  position: absolute;
  top: clamp(92px, 11vh, 128px);
  right: clamp(24px, 4.5vw, 72px);
  z-index: 6;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.map-controls button {
  padding: 7px 15px;
  border: 1px solid rgba(227, 190, 122, 0.3);
  background: rgba(18, 26, 31, 0.58);
  backdrop-filter: blur(8px);
  color: rgba(244, 236, 221, 0.88);
  font-size: 12.5px;
  letter-spacing: 1px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s;
}

.map-controls button:hover,
.map-controls button.active {
  background: #9c2e1c;
  border-color: #e6c380;
  color: #fff;
}

/* 点击省份弹出的地区档案抽屉 */
.region-drawer {
  position: absolute;
  right: clamp(24px, 4.5vw, 72px);
  bottom: 112px;
  z-index: 7;
  width: min(328px, calc(100% - 48px));
  background: rgba(20, 24, 28, 0.92);
  backdrop-filter: blur(10px);
  border-left: 3px solid #c94128;
  border-radius: 4px;
  padding: 18px 20px;
  color: #f3eadb;
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.5);
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 14px;
}

.drawer-eyebrow {
  font-size: 11px;
  color: #d8b574;
  letter-spacing: 2px;
}

.drawer-head h4 {
  font-size: 20px;
  letter-spacing: 3px;
}

.close-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: #f3eadb;
  border-radius: 50%;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.drawer-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.drawer-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  background: rgba(255, 245, 228, 0.06);
  border: none;
  border-radius: 3px;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
}

.drawer-item:hover {
  background: rgba(156, 46, 28, 0.42);
}

.drawer-item-left {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.drawer-icon {
  width: 24px;
  height: 24px;
  color: #e8c47a;
}

.drawer-item strong {
  display: block;
  font-size: 15px;
  color: #f6eee0;
}

.drawer-item small {
  font-size: 12px;
  color: rgba(243, 234, 219, 0.65);
}

.drawer-go {
  font-size: 13px;
  color: #e6c380;
  font-weight: 600;
  flex-shrink: 0;
}

.drawer-empty {
  font-size: 13px;
  color: rgba(243, 234, 219, 0.7);
}

.drawer-empty code {
  color: #e6c380;
}

/* 底部无框渐隐快捷直达栏 */
.map-bottom-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 96px;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 24px 10px;
  pointer-events: none;
}

.dock-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  pointer-events: auto;
}

.quick-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 15px 6px 10px;
  background: rgba(20, 30, 36, 0.56);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(227, 190, 122, 0.28);
  border-radius: 999px;
  color: #f3eadb;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s;
}

.chip-icon {
  width: 20px;
  height: 20px;
  color: #ecc87c;
  --icon-accent: #e06149;
  --icon-water: #7ad0d4;
  --icon-hole: #162228;
}

.quick-chip:hover .chip-icon {
  color: #fff4d6;
  --icon-accent: #ffbf75;
  --icon-hole: #6e1e12;
}

.quick-chip small {
  font-size: 11px;
  color: rgba(227, 190, 122, 0.72);
}

.quick-chip:hover {
  background: #9c2e1c;
  border-color: #f0cf8e;
  color: #fff;
  transform: translateY(-2px);
}

.quick-chip:hover small {
  color: rgba(255, 255, 255, 0.85);
}

.map-footnote {
  font-size: 12px;
  color: rgba(227, 212, 188, 0.45);
  letter-spacing: 1px;
  text-align: center;
}

@media (max-width: 820px) {
  .china-map-stage {
    height: 680px;
  }

  .map-controls {
    top: auto;
    bottom: 186px;
    right: 16px;
  }

  .province-name-tag {
    font-size: 10px;
  }
}
</style>
