<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { createChinaMapScene } from '../../utils/createChinaMapScene'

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
const markerLabels = ref([])
const activeRegion = ref(null)

let mapController = null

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
      aria-label="2.5D 中国古建筑山河沙盘，点击地图上的朱砂鎏金标记可直接进入对应建筑介绍页面"
    />

    <!-- 载入态 -->
    <div v-if="loading && !errorMessage" class="map-overlay-state">
      <span class="stamp">舆</span>
      <strong>山河沙盘展卷中…</strong>
      <p>正在生成中国省级浮雕与古建坐标</p>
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

    <!-- 悬浮可点击的古建筑鎏金名牌 -->
    <template v-if="!loading && !errorMessage">
      <button
        v-for="marker in markerLabels"
        v-show="marker.visible"
        :key="marker.id"
        type="button"
        class="map-pin-label"
        :style="{
          left: `${marker.x}px`,
          top: `${marker.y}px`
        }"
        :title="`点击步入 ${marker.building.name} 详细介绍页`"
        @click="goToBuilding(marker.building)"
      >
        <span class="pin-pulse" />
        <span class="pin-content">
          <strong class="pin-name">{{ marker.building.name }}</strong>
          <small class="pin-region">{{ marker.building.region }}</small>
        </span>
        <span class="pin-arrow">↗</span>
      </button>
    </template>

    <!-- 左上角无框大气标题 -->
    <header class="map-plaque">
      <span class="plaque-eyebrow">CHINA HERITAGE ATLAS · 2.5D RELIEF</span>
      <h3>山河营造舆图</h3>
      <p>
        收录 <strong>{{ buildings.length }}</strong> 处传世古建 · 拖拽旋转视角，点击地标步入详情
      </p>
    </header>

    <!-- 右上角极简视角控制栏 -->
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
          <div>
            <strong>{{ item.name }}</strong>
            <small>{{ item.dynasty }} · {{ item.category }}</small>
          </div>
          <span class="drawer-go">步入 →</span>
        </button>
      </div>
      <p v-else class="drawer-empty">
        该省暂未收录古建筑，可在 <code>src/data/buildings.js</code> 中继续扩充条目。
      </p>
    </aside>

    <!-- 底部渐隐过渡条：快捷跳转 + 说明脚注 -->
    <div class="map-bottom-bar">
      <div class="dock-chips">
        <button
          v-for="item in buildings"
          :key="item.id"
          type="button"
          class="quick-chip"
          @click="goToBuilding(item)"
        >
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
  /* 千里江山 · 松烟黛青展厅底色，与温润古玉中国浮雕形成高级明暗对比 */
  background: radial-gradient(
    ellipse at 50% 48%,
    #253740 0%,
    #18252c 54%,
    #111a1f 100%
  );
}

/* 上下三层水墨远山剪影，清透自然衔接宣纸背景 */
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

/* 悬浮古建鎏金名牌 */
.map-pin-label {
  position: absolute;
  transform: translate(-50%, -115%);
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px 6px 10px;
  background: rgba(20, 16, 13, 0.84);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(227, 190, 122, 0.58);
  border-radius: 4px;
  color: #f6eee0;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.map-pin-label:hover {
  transform: translate(-50%, -130%) scale(1.06);
  background: #9c2e1c;
  border-color: #f2d599;
  z-index: 6;
}

.pin-pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e55137;
  box-shadow: 0 0 0 3px rgba(229, 81, 55, 0.32);
  flex-shrink: 0;
}

.map-pin-label:hover .pin-pulse {
  background: #f5d89e;
  box-shadow: 0 0 0 3px rgba(245, 216, 158, 0.38);
}

.pin-content {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}

.pin-name {
  font-size: 14px;
  letter-spacing: 1px;
  font-weight: 600;
}

.pin-region {
  font-size: 11px;
  color: rgba(235, 214, 174, 0.78);
}

.pin-arrow {
  font-size: 12px;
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
  gap: 8px;
}

.map-controls button {
  padding: 7px 16px;
  border: 1px solid rgba(227, 190, 122, 0.28);
  background: rgba(18, 15, 12, 0.45);
  backdrop-filter: blur(8px);
  color: rgba(244, 236, 221, 0.85);
  font-size: 13px;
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
  z-index: 6;
  width: min(320px, calc(100% - 48px));
  background: rgba(20, 16, 13, 0.9);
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
}

.drawer-empty {
  font-size: 13px;
  color: rgba(243, 234, 219, 0.7);
}

.drawer-empty code {
  color: #e6c380;
}

/* 底部无框渐隐快捷直达栏（位于底部渐融带之上） */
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
  align-items: baseline;
  gap: 5px;
  padding: 6px 16px;
  background: rgba(255, 246, 230, 0.07);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(227, 190, 122, 0.26);
  border-radius: 999px;
  color: #f3eadb;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s;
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
}
</style>
