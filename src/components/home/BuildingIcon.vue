<script setup>
import { computed } from 'vue'
import { resolveBuildingIconType } from '../../utils/buildingMarkerFactory'

const props = defineProps({
  building: {
    type: Object,
    required: true
  }
})

const iconType = computed(() => resolveBuildingIconType(props.building))
</script>

<template>
  <!-- 太和殿 / 宫殿：重檐庑殿反翘金顶 + 朱墙殿柱 + 三层汉白玉须弥座 -->
  <svg
    v-if="iconType === 'palace'"
    class="building-icon"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <!-- 正脊与鸱吻 -->
    <path d="M12 8.2 H24 M11.5 6.5 V8.6 M24.5 6.5 V8.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    <!-- 上层庑殿曲顶 -->
    <path
      d="M12 8.4 H24 C26 11.4, 28.5 13, 30.8 13.8 L29.4 15 H6.6 L5.2 13.8 C7.5 13, 10 11.4, 12 8.4 Z"
      fill="currentColor"
      fill-opacity="0.28"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
    <!-- 下层宽檐 -->
    <path
      d="M8.5 16.5 H27.5 C29.5 18.2, 31.6 19.2, 33.4 19.6 L32 20.8 H4 L2.6 19.6 C4.4 19.2, 6.5 18.2, 8.5 16.5 Z"
      fill="currentColor"
      fill-opacity="0.22"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
    <!-- 朱墙殿身与柱网 -->
    <rect x="8.5" y="20.8" width="19" height="5.4" fill="var(--icon-accent, #cf5640)" fill-opacity="0.45" stroke="currentColor" stroke-width="1.3" />
    <path d="M13 20.8 V26.2 M18 20.8 V26.2 M23 20.8 V26.2" stroke="currentColor" stroke-width="1.2" />
    <!-- 三层须弥座台基 -->
    <path d="M5.5 26.4 H30.5 M4 28.6 H32 M2.5 31 H33.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  </svg>

  <!-- 应县木塔 / 高塔：五层收分八角反翘飞檐 + 耸立刹尖 -->
  <svg
    v-else-if="iconType === 'pagoda'"
    class="building-icon"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <!-- 塔刹 -->
    <path d="M18 3 V7.8 M16.4 6 H19.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <!-- 五层递扩飞檐 -->
    <path d="M13.5 10.6 Q18 7.5 22.5 10.6 Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
    <path d="M11.6 14.8 Q18 11.4 24.4 14.8 Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
    <path d="M9.8 19.2 Q18 15.6 26.2 19.2 Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
    <path d="M8.2 23.6 Q18 20 27.8 23.6 Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
    <path d="M6.6 28 Q18 24.4 29.4 28 Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
    <!-- 中轴塔身红木芯 -->
    <path d="M14.5 10.8 L12 28.2 H24 L21.5 10.8" fill="var(--icon-accent, #cf5640)" fill-opacity="0.34" stroke="currentColor" stroke-width="1.3" />
    <!-- 基台 -->
    <path d="M6.5 30.8 H29.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
  </svg>

  <!-- 赵州桥 / 古桥：单孔坦弧大拱 + 左右四孔敞肩小拱 + 碧水清波 -->
  <svg
    v-else-if="iconType === 'bridge'"
    class="building-icon"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <!-- 拱桥石躯 -->
    <path
      d="M3 20 Q18 10.2 33 20 V26.5 H27.2 Q18 17.5 8.8 26.5 H3 Z"
      fill="currentColor"
      fill-opacity="0.26"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linejoin="round"
    />
    <!-- 桥面弧形护栏 -->
    <path d="M3 17.4 Q18 7.8 33 17.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
    <!-- 四个标志性敞肩小拱 -->
    <circle cx="8.6" cy="20.2" r="1.7" fill="var(--icon-hole, #18252c)" stroke="currentColor" stroke-width="1.15" />
    <circle cx="13.2" cy="17.8" r="1.35" fill="var(--icon-hole, #18252c)" stroke="currentColor" stroke-width="1.1" />
    <circle cx="22.8" cy="17.8" r="1.35" fill="var(--icon-hole, #18252c)" stroke="currentColor" stroke-width="1.1" />
    <circle cx="27.4" cy="20.2" r="1.7" fill="var(--icon-hole, #18252c)" stroke="currentColor" stroke-width="1.15" />
    <!-- 洨河清波 -->
    <path
      d="M3.5 29.2 Q8 27.6 12.5 29.2 T21.5 29.2 T32.5 29.2"
      stroke="var(--icon-water, #7cc8cb)"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  </svg>

  <!-- 拙政园 / 园林：月洞门框景 + 翘角水榭 + 曲桥清波 -->
  <svg
    v-else-if="iconType === 'garden'"
    class="building-icon"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <!-- 月洞门外圈 -->
    <circle cx="18" cy="18" r="14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5" />
    <!-- 临水亭榭 -->
    <path
      d="M15 8.8 V10.5 M8.5 16 Q15 10.6 21.5 16 Z"
      fill="currentColor"
      fill-opacity="0.32"
      stroke="currentColor"
      stroke-width="1.35"
      stroke-linejoin="round"
    />
    <path d="M11.5 16 V22.5 M18.5 16 V22.5 M9.8 22.5 H20.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
    <!-- 小飞虹拱桥 -->
    <path
      d="M19.5 22.8 Q23.8 18.6 28 22.8"
      stroke="var(--icon-accent, #cf5640)"
      stroke-width="1.7"
      stroke-linecap="round"
    />
    <!-- 碧波倒影 -->
    <path
      d="M7.8 25.5 Q12.8 24 18 25.5 T28.2 25.5 M11 28.4 Q14.5 27.3 18 28.4 T25 28.4"
      stroke="var(--icon-water, #7cc8cb)"
      stroke-width="1.35"
      stroke-linecap="round"
    />
  </svg>

  <!-- 布达拉宫 / 雪域圣殿：红山坡基 + 梯形收分白宫群 + 居中红宫双金顶 -->
  <svg
    v-else-if="iconType === 'potala'"
    class="building-icon"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <!-- 居中红宫与鎏金双顶 -->
    <path d="M12.5 9.2 H23.5 L24.6 10.5 H11.4 Z" fill="currentColor" stroke="currentColor" stroke-width="1.1" />
    <polygon
      points="13.4,10.5 22.6,10.5 23.6,19.2 12.4,19.2"
      fill="var(--icon-accent, #cf5640)"
      fill-opacity="0.55"
      stroke="currentColor"
      stroke-width="1.35"
      stroke-linejoin="round"
    />
    <!-- 两侧收分白宫 -->
    <polygon
      points="7.2,15.5 12.6,15.5 12.2,23 5.8,23"
      fill="currentColor"
      fill-opacity="0.22"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linejoin="round"
    />
    <polygon
      points="23.4,15.5 28.8,15.5 30.2,23 23.8,23"
      fill="currentColor"
      fill-opacity="0.22"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linejoin="round"
    />
    <!-- 下层阶梯白宫长墙 -->
    <polygon
      points="5.2,23 30.8,23 32.6,29.8 3.4,29.8"
      fill="currentColor"
      fill-opacity="0.28"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
    <!-- 窗洞节奏 -->
    <path d="M16 14 H20 M10 26.2 H13 M16.5 26.2 H19.5 M23 26.2 H26" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
  </svg>

  <!-- 岳阳楼 / 盔顶名楼：弧曲如意盔顶 + 重檐阁楼 + 朱红拱门城台 -->
  <svg
    v-else
    class="building-icon"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <!-- 宝顶 -->
    <path d="M18 3.5 V6.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <!-- 标志性外凸再反翘「盔顶」 -->
    <path
      d="M18 6.6 C22.5 7.4, 24.5 10.8, 27.6 13.2 L26.2 14.4 H9.8 L8.4 13.2 C11.5 10.8, 13.5 7.4, 18 6.6 Z"
      fill="currentColor"
      fill-opacity="0.34"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
    <!-- 中层飞檐 -->
    <path
      d="M11 16.4 H25 L29.5 19.6 H6.5 Z"
      fill="currentColor"
      fill-opacity="0.24"
      stroke="currentColor"
      stroke-width="1.35"
      stroke-linejoin="round"
    />
    <path d="M12.2 14.4 V22.4 M23.8 14.4 V22.4" stroke="currentColor" stroke-width="1.35" />
    <!-- 朱红城台与中央拱门 -->
    <rect
      x="5.5"
      y="22.4"
      width="25"
      height="8.4"
      rx="1"
      fill="var(--icon-accent, #cf5640)"
      fill-opacity="0.4"
      stroke="currentColor"
      stroke-width="1.4"
    />
    <path d="M15 30.8 V27 A3 3 0 0 1 21 27 V30.8" fill="var(--icon-hole, #18252c)" stroke="currentColor" stroke-width="1.35" />
  </svg>
</template>

<style scoped>
.building-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  display: block;
}
</style>
