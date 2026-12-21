<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { anatomyLayers, roofRanks } from '../../data/architectureBlueprint'

const router = useRouter()

const activeLayerId = ref('dougong')
const activeRoofId = ref('wudian')

const activeLayer = computed(
  () => anatomyLayers.find((item) => item.id === activeLayerId.value) || anatomyLayers[0]
)

const activeRoof = computed(
  () => roofRanks.find((item) => item.id === activeRoofId.value) || roofRanks[0]
)

// 主立面图规则阵列坐标（保持《营造法式》轴对称精度）
const upperTileXs = [196, 224, 252, 280, 308, 336, 364, 396, 424, 452, 480, 508, 536, 564]
const lowerTileLeftXs = [118, 138, 158, 178, 198, 218]
const lowerTileRightXs = [542, 562, 582, 602, 622, 642]
const upperDougongXs = [194, 256, 318, 380, 442, 504, 566]
const lowerDougongXs = [142, 202, 262, 321, 380, 439, 498, 558, 618]
const columnXs = [142, 208, 274, 340, 420, 486, 552, 618]
const centralDoorBays = [
  { x1: 215, x2: 267 },
  { x1: 281, x2: 333 },
  { x1: 347, x2: 413, isCenter: true },
  { x1: 427, x2: 479 },
  { x1: 493, x2: 545 }
]
const tier1Posts = [122, 160, 198, 236, 274, 312, 448, 486, 524, 562, 600, 638]
const tier2Posts = [94, 134, 174, 214, 254, 294, 466, 506, 546, 586, 626, 666]
const tier3Posts = [68, 108, 148, 188, 228, 268, 308, 452, 492, 532, 572, 612, 652, 692]

// 四层立面标高与引导线锚点
const elevationAnchors = [
  { id: 'roof', y: 112, code: '01', label: '屋面举折', level: '+35.0m' },
  { id: 'dougong', y: 218, code: '02', label: '斗拱铺作', level: '+22.4m' },
  { id: 'columns', y: 278, code: '03', label: '抬梁柱网', level: '+13.8m' },
  { id: 'base', y: 364, code: '04', label: '须弥台基', level: '+8.1m' }
]

function selectLayer(id) {
  activeLayerId.value = id
}

function selectRoof(id) {
  activeRoofId.value = id
}

function goToBuilding(id) {
  router.push({ name: 'building-detail', params: { id } })
}

function goToGuide() {
  router.push({ name: 'guide' })
}
</script>

<template>
  <section class="blueprint-section" aria-label="古建筑营造白描解剖与屋顶礼制谱系">
    <div class="blueprint-inner">
      <!-- 一、交互式《营造法式》大木作四重白描解剖 -->
      <div class="anatomy-grid">
        <!-- 左侧：大型建筑立面线描图谱 -->
        <div class="drafting-board">
          <div class="board-header">
            <span class="board-stamp">营造法式 · 官式大木作立面图解</span>
            <span class="board-hint">悬停或点击图示结构层，细查营造力学</span>
          </div>

          <svg
            class="elevation-svg"
            viewBox="0 0 760 444"
            role="img"
            aria-label="中国古建筑重檐庑殿大木作四重立面交互解剖图，可点击屋面、斗拱、柱网、台基查看详解"
          >
            <defs>
              <pattern
                id="draftingGrid"
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 28 0 L 0 0 0 28"
                  fill="none"
                  stroke="#9c8b75"
                  stroke-width="0.55"
                  stroke-opacity="0.22"
                />
              </pattern>
            </defs>

            <!-- 淡雅图纸经纬网格与中轴基准线 -->
            <rect x="20" y="18" width="720" height="408" fill="url(#draftingGrid)" />
            <line
              x1="380"
              y1="26"
              x2="380"
              y2="416"
              stroke="#9c8b75"
              stroke-width="0.85"
              stroke-dasharray="6 5"
              stroke-opacity="0.45"
            />
            <!-- 地平基准线 ±0.00 -->
            <line
              x1="30"
              y1="402"
              x2="730"
              y2="402"
              stroke="#5c524b"
              stroke-width="1.35"
              stroke-opacity="0.7"
            />
            <text x="34" y="418" class="datum-text">±0.00 地平基准</text>

            <!-- 左侧标高刻度线（随高亮层同步变色） -->
            <g class="elevation-guides">
              <g
                v-for="anchor in elevationAnchors"
                :key="anchor.id"
                :class="['guide-row', { 'is-active': activeLayerId === anchor.id }]"
                @click="selectLayer(anchor.id)"
              >
                <line
                  x1="30"
                  :y1="anchor.y"
                  x2="96"
                  :y2="anchor.y"
                  class="guide-line"
                />
                <circle cx="96" :cy="anchor.y" r="3" class="guide-dot" />
                <text x="32" :y="anchor.y - 6" class="guide-level">
                  {{ anchor.level }}
                </text>
                <text x="32" :y="anchor.y + 13" class="guide-name">
                  {{ anchor.code }} {{ anchor.label }}
                </text>
              </g>
            </g>

            <!-- ================= 第 4 层：须弥座三层台基 ================= -->
            <g
              :class="[
                'bp-layer',
                activeLayerId === 'base' ? 'is-active' : 'is-dimmed'
              ]"
              tabindex="0"
              role="button"
              aria-label="查看须弥座台基结构"
              @mouseenter="selectLayer('base')"
              @click="selectLayer('base')"
              @keydown.enter="selectLayer('base')"
            >
              <!-- 点击热区底色晕染 -->
              <rect
                x="52"
                y="324"
                width="656"
                height="78"
                class="layer-wash"
              />

              <!-- 一层（上层）台基 -->
              <rect x="114" y="324" width="532" height="24" class="stroke-main fill-soft" />
              <line x1="114" y1="331" x2="646" y2="331" class="stroke-fine" />
              <line x1="114" y1="343" x2="646" y2="343" class="stroke-fine" />
              <!-- 上层望柱 -->
              <line
                v-for="px in tier1Posts"
                :key="'t1-' + px"
                :x1="px"
                y1="316"
                :x2="px"
                y2="324"
                class="stroke-mid"
              />
              <line x1="118" y1="319" x2="324" y2="319" class="stroke-fine" />
              <line x1="436" y1="319" x2="642" y2="319" class="stroke-fine" />

              <!-- 二层（中层）台基 -->
              <rect x="86" y="348" width="588" height="26" class="stroke-main fill-soft" />
              <line x1="86" y1="355" x2="674" y2="355" class="stroke-fine" />
              <line x1="86" y1="368" x2="674" y2="368" class="stroke-fine" />
              <line
                v-for="px in tier2Posts"
                :key="'t2-' + px"
                :x1="px"
                y1="340"
                :x2="px"
                y2="348"
                class="stroke-mid"
              />
              <line x1="90" y1="343" x2="312" y2="343" class="stroke-fine" />
              <line x1="448" y1="343" x2="670" y2="343" class="stroke-fine" />

              <!-- 三层（底层）台基 -->
              <rect x="58" y="374" width="644" height="28" class="stroke-main fill-soft" />
              <line x1="58" y1="382" x2="702" y2="382" class="stroke-fine" />
              <line x1="58" y1="395" x2="702" y2="395" class="stroke-fine" />
              <line
                v-for="px in tier3Posts"
                :key="'t3-' + px"
                :x1="px"
                y1="366"
                :x2="px"
                y2="374"
                class="stroke-mid"
              />
              <line x1="62" y1="369" x2="316" y2="369" class="stroke-fine" />
              <line x1="444" y1="369" x2="698" y2="369" class="stroke-fine" />

              <!-- 排水螭首小示意（台基两侧角端） -->
              <path d="M114 334 H103 M646 334 H657 M86 360 H75 M674 360 H685 M58 387 H47 M702 387 H713" class="stroke-mid" />

              <!-- 中轴御路丹陛与左右阶梯 -->
              <polygon
                points="336,324 424,324 446,402 314,402"
                class="stroke-main fill-paper"
              />
              <polygon
                points="358,324 402,324 412,402 348,402"
                class="stroke-mid fill-soft"
              />
              <!-- 御路阶梯踏步横线 -->
              <g class="stroke-fine">
                <line x1="333" y1="338" x2="356" y2="338" />
                <line x1="329" y1="352" x2="354" y2="352" />
                <line x1="325" y1="366" x2="352" y2="366" />
                <line x1="321" y1="380" x2="350" y2="380" />
                <line x1="317" y1="392" x2="349" y2="392" />
                <line x1="404" y1="338" x2="427" y2="338" />
                <line x1="406" y1="352" x2="431" y2="352" />
                <line x1="408" y1="366" x2="435" y2="366" />
                <line x1="410" y1="380" x2="439" y2="380" />
                <line x1="411" y1="392" x2="443" y2="392" />
              </g>
              <!-- 御路中央云龙雕纹线 -->
              <path
                d="M370 338 Q380 332 390 338 T370 356 T390 374 T370 390"
                fill="none"
                class="stroke-fine"
              />
            </g>

            <!-- ================= 第 3 层：抬梁柱网与隔扇 ================= -->
            <g
              :class="[
                'bp-layer',
                activeLayerId === 'columns' ? 'is-active' : 'is-dimmed'
              ]"
              tabindex="0"
              role="button"
              aria-label="查看抬梁柱网与隔扇结构"
              @mouseenter="selectLayer('columns')"
              @click="selectLayer('columns')"
              @keydown.enter="selectLayer('columns')"
            >
              <rect
                x="130"
                y="232"
                width="500"
                height="92"
                class="layer-wash"
              />

              <!-- 殿身背墙轮廓 -->
              <rect x="142" y="234" width="476" height="90" class="stroke-fine fill-paper" />

              <!-- 两侧槛窗与山墙 -->
              <rect x="154" y="252" width="42" height="38" class="stroke-mid fill-soft" />
              <path d="M175 252 V290 M154 271 H196" class="stroke-fine" />
              <rect x="564" y="252" width="42" height="38" class="stroke-mid fill-soft" />
              <path d="M585 252 V290 M564 271 H606" class="stroke-fine" />

              <!-- 中央五开间菱花隔扇门窗 -->
              <g v-for="(bay, bIdx) in centralDoorBays" :key="'bay-' + bIdx">
                <rect
                  :x="bay.x1"
                  y="246"
                  :width="bay.x2 - bay.x1"
                  height="78"
                  class="stroke-mid fill-soft"
                />
                <!-- 上部横披与隔心格栅 -->
                <line :x1="bay.x1" y1="258" :x2="bay.x2" y2="258" class="stroke-fine" />
                <line :x1="bay.x1" y1="296" :x2="bay.x2" y2="296" class="stroke-fine" />
                <line
                  :x1="(bay.x1 + bay.x2) / 2"
                  y1="246"
                  :x2="(bay.x1 + bay.x2) / 2"
                  y2="324"
                  class="stroke-fine"
                />
                <path
                  v-if="bay.isCenter"
                  :d="`M${bay.x1 + 8} 264 L${bay.x2 - 8} 290 M${bay.x2 - 8} 264 L${bay.x1 + 8} 290`"
                  class="stroke-fine"
                />
              </g>

              <!-- 八根通天檐柱 + 柱础 + 柱头雀替 -->
              <g v-for="cx in columnXs" :key="'col-' + cx">
                <!-- 柱身 -->
                <rect
                  :x="cx - 5"
                  y="234"
                  width="10"
                  height="84"
                  class="stroke-main fill-paper"
                />
                <!-- 石柱础 -->
                <polygon
                  :points="`${cx - 8},324 ${cx + 8},324 ${cx + 6},318 ${cx - 6},318`"
                  class="stroke-main fill-soft"
                />
                <!-- 雀替托木 -->
                <path
                  :d="`M${cx - 12} 242 Q${cx - 6} 244 ${cx - 5} 252 M${cx + 12} 242 Q${cx + 6} 244 ${cx + 5} 252`"
                  fill="none"
                  class="stroke-fine"
                />
              </g>

              <!-- 贯通额枋横梁 -->
              <rect x="136" y="232" width="488" height="10" class="stroke-main fill-soft" />
            </g>

            <!-- ================= 第 2 层：上下重檐斗拱铺作层 ================= -->
            <g
              :class="[
                'bp-layer',
                activeLayerId === 'dougong' ? 'is-active' : 'is-dimmed'
              ]"
              tabindex="0"
              role="button"
              aria-label="查看斗拱铺作层结构"
              @mouseenter="selectLayer('dougong')"
              @click="selectLayer('dougong')"
              @keydown.enter="selectLayer('dougong')"
            >
              <!-- 上下檐斗拱热区 -->
              <rect x="172" y="148" width="416" height="24" class="layer-wash" />
              <rect x="122" y="206" width="516" height="26" class="layer-wash" />

              <!-- 上檐斗拱带（重檐之间） -->
              <rect x="178" y="148" width="404" height="22" class="stroke-mid fill-paper" />
              <line x1="178" y1="164" x2="582" y2="164" class="stroke-fine" />
              <g v-for="dx in upperDougongXs" :key="'udg-' + dx">
                <!-- 坐斗与层叠拱臂 -->
                <polygon
                  :points="`${dx - 13},150 ${dx + 13},150 ${dx + 9},156 ${dx - 9},156`"
                  class="stroke-mid fill-soft"
                />
                <polygon
                  :points="`${dx - 8},156 ${dx + 8},156 ${dx + 5},163 ${dx - 5},163`"
                  class="stroke-main fill-paper"
                />
                <line :x1="dx" y1="150" :x2="dx" y2="164" class="stroke-fine" />
              </g>

              <!-- 下檐斗拱带（柱头铺作与补间铺作） -->
              <rect x="126" y="206" width="508" height="26" class="stroke-main fill-paper" />
              <line x1="126" y1="224" x2="634" y2="224" class="stroke-mid" />
              <g v-for="dx in lowerDougongXs" :key="'ldg-' + dx">
                <polygon
                  :points="`${dx - 15},208 ${dx + 15},208 ${dx + 11},215 ${dx - 11},215`"
                  class="stroke-main fill-soft"
                />
                <polygon
                  :points="`${dx - 10},215 ${dx + 10},215 ${dx + 6},223 ${dx - 6},223`"
                  class="stroke-main fill-paper"
                />
                <rect
                  :x="dx - 4"
                  y="223"
                  width="8"
                  height="6"
                  class="stroke-mid fill-soft"
                />
              </g>
            </g>

            <!-- ================= 第 1 层：重檐庑殿举折屋面与脊兽 ================= -->
            <g
              :class="[
                'bp-layer',
                activeLayerId === 'roof' ? 'is-active' : 'is-dimmed'
              ]"
              tabindex="0"
              role="button"
              aria-label="查看举折屋面与脊兽结构"
              @mouseenter="selectLayer('roof')"
              @click="selectLayer('roof')"
              @keydown.enter="selectLayer('roof')"
            >
              <!-- 上檐重檐庑殿主屋面（举折反宇曲线） -->
              <path
                d="M248 68 L512 68 C544 106, 588 134, 640 144 L628 152 L132 152 L120 144 C172 134, 216 106, 248 68 Z"
                class="stroke-main fill-roof"
              />
              <!-- 屋面檐口飞翘双线 -->
              <path
                d="M120 144 C210 150, 550 150, 640 144"
                fill="none"
                class="stroke-mid"
              />
              <!-- 正脊双线 -->
              <rect x="246" y="61" width="268" height="8" class="stroke-main fill-paper" />
              <!-- 左右鸱吻（龙尾正脊吻兽） -->
              <path
                d="M246 69 L246 47 C236 47, 232 54, 235 61 C238 64, 241 61, 240 57 M235 69 H250"
                class="stroke-main fill-soft"
              />
              <path
                d="M514 69 L514 47 C524 47, 528 54, 525 61 C522 64, 519 61, 520 57 M510 69 H525"
                class="stroke-main fill-soft"
              />
              <!-- 垂脊檐角脊兽剪影点 -->
              <path
                d="M136 139 L140 133 M145 136 L149 131 M154 133 L158 128 M624 139 L620 133 M615 136 L611 131 M606 133 L602 128"
                class="stroke-mid"
              />
              <!-- 上檐筒瓦垅线 -->
              <path
                v-for="tx in upperTileXs"
                :key="'ut-' + tx"
                :d="`M${380 + (tx - 380) * 0.68} 70 Q${380 + (tx - 380) * 0.86} 112 ${tx} 148`"
                fill="none"
                class="stroke-tile"
              />

              <!-- 下檐坡面（挑出护柱） -->
              <path
                d="M174 170 L586 170 C618 188, 648 198, 680 202 L668 208 L92 208 L80 202 C112 198, 142 188, 174 170 Z"
                class="stroke-main fill-roof"
              />
              <path
                d="M80 202 C180 207, 580 207, 680 202"
                fill="none"
                class="stroke-mid"
              />
              <!-- 下檐筒瓦垅线（左右两翼） -->
              <line
                v-for="lx in lowerTileLeftXs"
                :key="'ltl-' + lx"
                :x1="lx + 24"
                y1="171"
                :x2="lx"
                y2="205"
                class="stroke-tile"
              />
              <line
                v-for="rx in lowerTileRightXs"
                :key="'ltr-' + rx"
                :x1="rx - 24"
                y1="171"
                :x2="rx"
                y2="205"
                class="stroke-tile"
              />
            </g>

            <!-- 右上角古建图谱落款朱印 -->
            <g class="blueprint-seal" aria-hidden="true">
              <rect
                x="674"
                y="34"
                width="34"
                height="34"
                rx="2"
                fill="none"
                stroke="#8c2d19"
                stroke-width="1.3"
                stroke-opacity="0.65"
              />
              <text x="691" y="49" text-anchor="middle" class="seal-txt">营</text>
              <text x="691" y="63" text-anchor="middle" class="seal-txt">造</text>
            </g>
          </svg>
        </div>

        <!-- 右侧：结构层实时释义栏（无框宣纸排版） -->
        <div class="anatomy-panel">
          <!-- 四重结构切换条 -->
          <div class="layer-tabs" role="tablist" aria-label="选择建筑结构层">
            <button
              v-for="layer in anatomyLayers"
              :key="layer.id"
              type="button"
              role="tab"
              :aria-selected="activeLayerId === layer.id"
              :class="['layer-tab', { 'is-active': activeLayerId === layer.id }]"
              @click="selectLayer(layer.id)"
            >
              <span class="tab-code">{{ layer.code }}</span>
              <span class="tab-label">{{ layer.name.slice(0, 4) }}</span>
            </button>
          </div>

          <Transition name="panel-fade" mode="out-in">
            <div :key="activeLayer.id" class="layer-detail">
              <div class="detail-meta">
                <span class="treatise-tag">{{ activeLayer.treatiseTerm }}</span>
                <span class="elevation-tag">立面标高 {{ activeLayer.elevation }}</span>
              </div>

              <h3 class="layer-title">{{ activeLayer.name }}</h3>
              <p class="layer-tagline">{{ activeLayer.tagline }}</p>

              <p class="layer-summary">{{ activeLayer.summary }}</p>

              <!-- 力学与礼制要点 -->
              <div class="mechanics-list">
                <div
                  v-for="item in activeLayer.mechanics"
                  :key="item.label"
                  class="mechanic-row"
                >
                  <span class="mechanic-label">{{ item.label }}</span>
                  <p class="mechanic-value">{{ item.value }}</p>
                </div>
              </div>

              <!-- 实景印证跳转 -->
              <div class="related-strip">
                <span class="related-heading">本站实景印证</span>
                <div class="related-chips">
                  <button
                    v-for="b in activeLayer.relatedBuildings"
                    :key="b.id"
                    type="button"
                    class="related-chip"
                    @click="goToBuilding(b.id)"
                  >
                    <strong>{{ b.name }}</strong>
                    <small>{{ b.note }}</small>
                    <span class="chip-arrow" aria-hidden="true">↗</span>
                  </button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- 二、古建五式屋顶礼制谱系（并列线描图鉴，与实景轮播彻底区隔） -->
      <div class="roof-atlas">
        <div class="atlas-header">
          <div>
            <span class="atlas-eyebrow">ROOF TYPOLOGY · 屋顶礼制谱系</span>
            <h3>一眼辨屋顶，读懂古代等级与气象</h3>
          </div>
          <button type="button" class="guide-link-btn" @click="goToGuide">
            更多斗拱与构件通识
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        <div class="roof-matrix" role="tablist" aria-label="切换五种经典古建屋顶形制">
          <button
            v-for="roof in roofRanks"
            :key="roof.id"
            type="button"
            role="tab"
            :aria-selected="activeRoofId === roof.id"
            :class="['roof-tile', { 'is-active': activeRoofId === roof.id }]"
            @click="selectRoof(roof.id)"
          >
            <!-- 五种建筑屋顶精细线描剪影 -->
            <svg
              class="roof-svg"
              viewBox="0 0 180 96"
              fill="none"
              aria-hidden="true"
            >
              <!-- 1. 重檐庑殿顶 -->
              <g v-if="roof.id === 'wudian'">
                <path
                  d="M52 24 H128 C139 39, 152 48, 166 52 H14 C28 48, 41 39, 52 24 Z"
                  class="r-fill r-stroke"
                />
                <path d="M52 24 V17 M128 24 V17 M48 24 H132" class="r-stroke" />
                <path
                  d="M36 60 H144 C154 67, 164 71, 173 73 H7 C16 71, 26 67, 36 60 Z"
                  class="r-fill r-stroke"
                />
                <path d="M36 52 V60 M144 52 V60 M28 73 V84 M152 73 V84 M18 84 H162" class="r-fine" />
              </g>

              <!-- 2. 重檐歇山顶（突出两翼三角形山花） -->
              <g v-else-if="roof.id === 'xieshan'">
                <path
                  d="M56 22 H124 L138 40 C148 47, 158 50, 166 52 H14 C22 50, 32 47, 42 40 Z"
                  class="r-fill r-stroke"
                />
                <!-- 左右山花三角形 -->
                <polygon points="56,22 42,40 60,40" class="r-gable" />
                <polygon points="124,22 138,40 120,40" class="r-gable" />
                <path d="M56 22 V16 M124 22 V16" class="r-stroke" />
                <path
                  d="M34 60 H146 C155 67, 164 71, 172 73 H8 C16 71, 25 67, 34 60 Z"
                  class="r-fill r-stroke"
                />
                <path d="M34 52 V60 M146 52 V60 M28 73 V84 M152 73 V84 M18 84 H162" class="r-fine" />
              </g>

              <!-- 3. 如意斗拱盔顶（岳阳楼标志性弧曲盔帽轮廓） -->
              <g v-else-if="roof.id === 'kuiding'">
                <!-- 宝顶 -->
                <path d="M90 10 V19 M86 16 H94" class="r-stroke" />
                <!-- 外凸再反翘的头盔双曲轮廓 -->
                <path
                  d="M90 19 C114 22, 128 36, 140 50 C148 58, 158 61, 166 60 L156 66 H24 L14 60 C22 61, 32 58, 40 50 C52 36, 66 22, 90 19 Z"
                  class="r-fill r-stroke"
                />
                <!-- 中心正面盔脊 -->
                <path d="M90 19 C90 36, 90 50, 90 66" class="r-fine" />
                <path d="M90 19 C106 34, 118 50, 124 66 M90 19 C74 34, 62 50, 56 66" class="r-fine" />
                <path d="M38 66 V84 M142 66 V84 M24 84 H156" class="r-fine" />
              </g>

              <!-- 4. 八角攒尖顶（众脊汇于高耸宝顶塔刹） -->
              <g v-else-if="roof.id === 'zuanjian'">
                <!-- 塔刹宝顶 -->
                <path d="M90 7 V22 M85 15 H95 M87 19 H93" class="r-stroke" />
                <path
                  d="M90 22 C104 42, 124 54, 152 60 L142 66 H38 L28 60 C56 54, 76 42, 90 22 Z"
                  class="r-fill r-stroke"
                />
                <path d="M90 22 L70 66 M90 22 L110 66 M90 22 V66" class="r-fine" />
                <path d="M48 66 V84 M132 66 V84 M34 84 H146" class="r-fine" />
              </g>

              <!-- 5. 卷棚与江南园林顶（圆润无尖脊 + 轻盈飞檐） -->
              <g v-else>
                <path
                  d="M52 38 C68 28, 112 28, 128 38 C142 48, 156 56, 168 58 L158 64 H22 L12 58 C24 56, 38 48, 52 38 Z"
                  class="r-fill r-stroke"
                />
                <!-- 卷棚弧面瓦线 -->
                <path d="M58 34 Q90 30 122 34" class="r-fine" />
                <path d="M38 64 V84 M142 64 V84 M64 64 V84 M116 64 V84 M22 84 H158" class="r-fine" />
                <path d="M38 74 H64 M116 74 H142" class="r-fine" />
              </g>
            </svg>

            <strong class="roof-name">{{ roof.name }}</strong>
            <span class="roof-rank-tag">{{ roof.rankLabel }}</span>
          </button>
        </div>

        <!-- 下方开放式屋顶礼制对照说明条 -->
        <Transition name="panel-fade" mode="out-in">
          <div :key="activeRoof.id" class="roof-readout">
            <div class="readout-left">
              <div class="readout-title-row">
                <strong>{{ activeRoof.name }}</strong>
                <span class="readout-spec">{{ activeRoof.ridgeSpec }}</span>
                <span class="rank-meter" :aria-label="`礼制等级 ${activeRoof.rankLevel} 星`">
                  <i
                    v-for="n in 5"
                    :key="n"
                    :class="['rank-pip', { 'is-filled': n <= activeRoof.rankLevel }]"
                  />
                </span>
              </div>
              <p class="readout-trait">{{ activeRoof.trait }}</p>
            </div>

            <button
              type="button"
              class="readout-link"
              @click="goToBuilding(activeRoof.exampleBuildingId)"
            >
              实景对照 · {{ activeRoof.exampleName }}
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.blueprint-section {
  width: 100%;
  padding: 6px 0 92px;
}

.blueprint-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 48px);
}

/* 一、四重解剖双栏布局 */
.anatomy-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.32fr) minmax(0, 1fr);
  gap: clamp(28px, 4vw, 54px);
  align-items: center;
}

.drafting-board {
  position: relative;
}

.board-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(133, 119, 107, 0.25);
}

.board-stamp {
  font-size: 12px;
  letter-spacing: 2.5px;
  color: var(--color-primary);
  font-weight: 600;
}

.board-hint {
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--color-ink-light);
}

.elevation-svg {
  width: 100%;
  height: auto;
  display: block;
  user-select: none;
}

.datum-text {
  font-size: 10px;
  fill: #85776b;
  letter-spacing: 1px;
}

/* 左侧标高引导线 */
.guide-row {
  cursor: pointer;
}

.guide-line {
  stroke: #9c8b75;
  stroke-width: 0.9;
  stroke-dasharray: 3 3;
  transition: stroke 0.28s ease, stroke-width 0.28s ease;
}

.guide-dot {
  fill: #9c8b75;
  transition: fill 0.28s ease, r 0.28s ease;
}

.guide-level {
  font-size: 10px;
  fill: #85776b;
  letter-spacing: 0.5px;
  transition: fill 0.28s ease;
}

.guide-name {
  font-size: 11px;
  fill: #5c524b;
  letter-spacing: 1px;
  transition: fill 0.28s ease;
}

.guide-row.is-active .guide-line {
  stroke: #9e2a2b;
  stroke-width: 1.4;
  stroke-dasharray: none;
}

.guide-row.is-active .guide-dot {
  fill: #9e2a2b;
}

.guide-row.is-active .guide-level,
.guide-row.is-active .guide-name {
  fill: #8c2d19;
  font-weight: 700;
}

/* 白描结构层状态样式 */
.bp-layer {
  cursor: pointer;
  outline: none;
  transition: opacity 0.35s ease;
}

.bp-layer.is-dimmed {
  opacity: 0.44;
}

.bp-layer.is-dimmed:hover {
  opacity: 0.78;
}

.bp-layer.is-active {
  opacity: 1;
}

.bp-layer .layer-wash {
  fill: transparent;
  transition: fill 0.32s ease;
}

.bp-layer.is-active .layer-wash {
  fill: rgba(158, 42, 43, 0.065);
}

.bp-layer .stroke-main {
  stroke: #3f3630;
  stroke-width: 1.55;
  stroke-linejoin: round;
  stroke-linecap: round;
  transition: stroke 0.32s ease;
}

.bp-layer .stroke-mid {
  stroke: #5b4f46;
  stroke-width: 1.1;
  stroke-linejoin: round;
  stroke-linecap: round;
  transition: stroke 0.32s ease;
}

.bp-layer .stroke-fine {
  stroke: #7a6d61;
  stroke-width: 0.8;
  transition: stroke 0.32s ease;
}

.bp-layer .stroke-tile {
  stroke: #85776b;
  stroke-width: 0.7;
  stroke-opacity: 0.65;
  transition: stroke 0.32s ease;
}

.bp-layer .fill-paper {
  fill: #f6f2ea;
}

.bp-layer .fill-soft {
  fill: rgba(214, 198, 174, 0.25);
  transition: fill 0.32s ease;
}

.bp-layer .fill-roof {
  fill: rgba(214, 198, 174, 0.3);
  transition: fill 0.32s ease;
}

/* 激活结构层转为朱砂细笔高亮 */
.bp-layer.is-active .stroke-main {
  stroke: #9e2a2b;
  stroke-width: 1.85;
}

.bp-layer.is-active .stroke-mid {
  stroke: #a8332b;
  stroke-width: 1.25;
}

.bp-layer.is-active .stroke-fine,
.bp-layer.is-active .stroke-tile {
  stroke: rgba(158, 42, 43, 0.62);
}

.bp-layer.is-active .fill-soft,
.bp-layer.is-active .fill-roof {
  fill: rgba(158, 42, 43, 0.11);
}

.seal-txt {
  font-size: 11px;
  fill: #8c2d19;
  fill-opacity: 0.75;
  font-weight: 700;
}

/* 右侧结构释义栏 */
.anatomy-panel {
  display: flex;
  flex-direction: column;
}

.layer-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 24px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(133, 119, 107, 0.24);
}

.layer-tab {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 8px 10px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 2px;
  cursor: pointer;
  color: var(--color-ink-light);
  transition: all 0.22s ease;
}

.layer-tab:hover {
  color: var(--color-ink);
  border-color: rgba(133, 119, 107, 0.3);
}

.layer-tab.is-active {
  background: rgba(140, 45, 25, 0.08);
  border-color: rgba(140, 45, 25, 0.45);
  color: var(--color-primary);
}

.tab-code {
  font-size: 11px;
  letter-spacing: 1px;
  opacity: 0.75;
}

.tab-label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.treatise-tag {
  font-size: 12px;
  letter-spacing: 2px;
  color: var(--color-primary);
}

.elevation-tag {
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--color-ink-light);
}

.layer-title {
  font-size: clamp(24px, 2.5vw, 32px);
  font-weight: 700;
  letter-spacing: 4px;
  color: var(--color-ink);
  margin-bottom: 6px;
}

.layer-tagline {
  font-size: 14px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
  margin-bottom: 16px;
}

.layer-summary {
  font-size: 15px;
  line-height: 1.88;
  color: var(--color-ink-muted);
  text-align: justify;
  margin-bottom: 22px;
}

.mechanics-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
  border-top: 1px solid rgba(133, 119, 107, 0.22);
  border-bottom: 1px solid rgba(133, 119, 107, 0.22);
  margin-bottom: 20px;
}

.mechanic-row {
  display: grid;
  grid-template-columns: 74px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
}

.mechanic-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: var(--color-primary);
}

.mechanic-value {
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--color-ink-muted);
}

.related-heading {
  display: block;
  font-size: 11px;
  letter-spacing: 2.5px;
  color: var(--color-ink-light);
  margin-bottom: 10px;
}

.related-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.related-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  padding: 8px 14px;
  background: rgba(252, 250, 245, 0.85);
  border: 1px solid rgba(140, 45, 25, 0.28);
  border-radius: 2px;
  color: var(--color-ink);
  cursor: pointer;
  transition: all 0.22s ease;
}

.related-chip:hover {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fcf7ee;
  transform: translateY(-1px);
}

.related-chip strong {
  font-size: 13.5px;
  letter-spacing: 1.5px;
}

.related-chip small {
  font-size: 11.5px;
  opacity: 0.72;
}

.chip-arrow {
  font-size: 12px;
  opacity: 0.75;
}

/* 二、五式屋顶礼制谱系 */
.roof-atlas {
  margin-top: 64px;
  padding-top: 44px;
  border-top: 1px solid rgba(133, 119, 107, 0.26);
}

.atlas-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 26px;
}

.atlas-eyebrow {
  display: block;
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--color-primary);
  margin-bottom: 6px;
}

.atlas-header h3 {
  font-size: clamp(20px, 2.2vw, 26px);
  font-weight: 600;
  letter-spacing: 3px;
  color: var(--color-ink);
}

.guide-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: transparent;
  border: 1px solid rgba(133, 119, 107, 0.36);
  border-radius: 2px;
  font-size: 13px;
  letter-spacing: 1.5px;
  color: var(--color-ink-muted);
  cursor: pointer;
  transition: all 0.22s ease;
}

.guide-link-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.roof-matrix {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.roof-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 12px 16px;
  background: rgba(252, 250, 245, 0.45);
  border: 1px solid rgba(133, 119, 107, 0.24);
  border-radius: 2px;
  cursor: pointer;
  color: var(--color-ink);
  transition: all 0.26s ease;
}

.roof-tile:hover {
  transform: translateY(-3px);
  border-color: rgba(140, 45, 25, 0.48);
  background: rgba(252, 250, 245, 0.85);
}

.roof-tile.is-active {
  background: #fcfaf5;
  border-color: var(--color-primary);
  box-shadow: 0 12px 26px rgba(140, 45, 25, 0.11);
}

.roof-tile.is-active::after {
  content: '';
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: -1px;
  height: 2.5px;
  background: var(--color-primary);
}

.roof-svg {
  width: 100%;
  max-width: 150px;
  height: auto;
  margin-bottom: 10px;
}

.roof-svg .r-stroke {
  stroke: #4c423b;
  stroke-width: 1.5;
  stroke-linejoin: round;
  stroke-linecap: round;
  transition: stroke 0.25s ease;
}

.roof-svg .r-fine {
  stroke: #85776b;
  stroke-width: 0.9;
  transition: stroke 0.25s ease;
}

.roof-svg .r-fill {
  fill: rgba(199, 180, 155, 0.22);
  transition: fill 0.25s ease;
}

.roof-svg .r-gable {
  fill: #f6f2ea;
  stroke: #4c423b;
  stroke-width: 1.2;
}

.roof-tile.is-active .r-stroke,
.roof-tile.is-active .r-gable {
  stroke: #9e2a2b;
}

.roof-tile.is-active .r-fine {
  stroke: rgba(158, 42, 43, 0.55);
}

.roof-tile.is-active .r-fill {
  fill: rgba(158, 42, 43, 0.12);
}

.roof-name {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 1.5px;
  margin-bottom: 4px;
}

.roof-tile.is-active .roof-name {
  color: var(--color-primary);
}

.roof-rank-tag {
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--color-ink-light);
}

/* 底部屋顶解读横条 */
.roof-readout {
  margin-top: 22px;
  padding: 20px 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 28px;
  background: rgba(252, 250, 245, 0.72);
  border-left: 3px solid var(--color-primary);
  border-top: 1px solid rgba(133, 119, 107, 0.18);
  border-bottom: 1px solid rgba(133, 119, 107, 0.18);
}

.readout-left {
  flex: 1 1 460px;
}

.readout-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.readout-title-row strong {
  font-size: 17px;
  letter-spacing: 2px;
  color: var(--color-ink);
}

.readout-spec {
  font-size: 12px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
  padding: 2px 9px;
  background: rgba(140, 45, 25, 0.08);
  border-radius: 2px;
}

.rank-meter {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.rank-pip {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(133, 119, 107, 0.25);
}

.rank-pip.is-filled {
  background: var(--color-primary);
}

.readout-trait {
  font-size: 14px;
  line-height: 1.75;
  color: var(--color-ink-muted);
}

.readout-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 18px;
  background: var(--color-primary);
  color: #fcf7ee;
  border: none;
  border-radius: 2px;
  font-size: 13px;
  letter-spacing: 1.5px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.22s ease, transform 0.22s ease;
}

.readout-link:hover {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
}

/* 切换微动效 */
.panel-fade-enter-active,
.panel-fade-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.panel-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.panel-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 1024px) {
  .anatomy-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .roof-matrix {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .layer-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .roof-matrix {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .roof-readout {
    padding: 16px;
  }
}
</style>
