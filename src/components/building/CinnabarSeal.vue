<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: '寻迹已成'
  },
  size: {
    type: Number,
    default: 88
  },
  animate: {
    type: Boolean,
    default: false
  },
  muted: {
    type: Boolean,
    default: false
  }
})

// 传统四字篆印按“右上→右下→左上→左下”经典竖排读序排布
const chars = computed(() => {
  const arr = Array.from(props.text.trim().slice(0, 4))
  while (arr.length < 4) arr.push('印')
  return {
    topRight: arr[0],
    bottomRight: arr[1],
    topLeft: arr[2],
    bottomLeft: arr[3]
  }
})
</script>

<template>
  <div
    :class="['cinnabar-seal', { 'is-animated': animate, 'is-muted': muted }]"
    :style="{ width: `${size}px`, height: `${size}px` }"
    :aria-label="`朱砂印章：${text}`"
  >
    <svg viewBox="0 0 100 100" class="seal-svg" aria-hidden="true">
      <!-- 外印框与微斑驳内框 -->
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="6"
        fill="none"
        stroke="currentColor"
        stroke-width="4.5"
      />
      <rect
        x="11"
        y="11"
        width="78"
        height="78"
        rx="3"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-dasharray="28 3 18 2"
      />
      <!-- 中线十字淡纹 -->
      <line
        x1="50"
        y1="14"
        x2="50"
        y2="86"
        stroke="currentColor"
        stroke-width="0.9"
        stroke-opacity="0.35"
      />
      <!-- 四字古典印文（右上、右下、左上、左下） -->
      <text x="69" y="42" text-anchor="middle" class="seal-char">
        {{ chars.topRight }}
      </text>
      <text x="69" y="79" text-anchor="middle" class="seal-char">
        {{ chars.bottomRight }}
      </text>
      <text x="31" y="42" text-anchor="middle" class="seal-char">
        {{ chars.topLeft }}
      </text>
      <text x="31" y="79" text-anchor="middle" class="seal-char">
        {{ chars.bottomLeft }}
      </text>
    </svg>
  </div>
</template>

<style scoped>
.cinnabar-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #a8251a;
  transform: rotate(-7deg);
  filter: drop-shadow(0 2px 4px rgba(140, 32, 22, 0.22));
  user-select: none;
  flex-shrink: 0;
}

.cinnabar-seal.is-muted {
  color: rgba(133, 119, 107, 0.34);
  transform: rotate(-4deg);
  filter: none;
}

.cinnabar-seal.is-animated {
  animation: stampSlam 0.58s cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
}

@keyframes stampSlam {
  0% {
    opacity: 0;
    transform: scale(2.45) rotate(-19deg);
  }
  58% {
    opacity: 1;
    transform: scale(0.92) rotate(-5deg);
  }
  78% {
    transform: scale(1.04) rotate(-8deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(-7deg);
  }
}

.seal-svg {
  width: 100%;
  height: 100%;
}

.seal-char {
  fill: currentColor;
  font-family: 'Noto Serif SC', 'FangSong', 'STSong', 'KaiTi', serif;
  font-size: 29px;
  font-weight: 700;
}
</style>
