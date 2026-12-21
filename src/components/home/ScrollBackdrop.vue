<template>
  <div class="scroll-backdrop" aria-hidden="true">
    <!-- 左侧装裱竖栏：双细线 + 回纹角饰 + 竖排题记 -->
    <aside class="margin-rail rail-left">
      <div class="rail-frame">
        <svg class="corner-ornament corner-top" viewBox="0 0 36 36" fill="none">
          <path
            d="M2 34 V2 H34 M8 28 V8 H28 M14 20 V14 H20"
            stroke="currentColor"
            stroke-width="1.2"
          />
        </svg>

        <div class="vertical-block block-upper">
          <span class="mini-seal">山河</span>
          <p class="vertical-text">华夏营造 · 循迹九州</p>
        </div>

        <div class="lattice-medallion">
          <svg viewBox="0 0 48 48" fill="none">
            <rect x="4" y="4" width="40" height="40" stroke="currentColor" stroke-width="1" />
            <rect x="10" y="10" width="28" height="28" stroke="currentColor" stroke-width="0.9" />
            <path d="M24 4 V44 M4 24 H44" stroke="currentColor" stroke-width="0.8" />
            <rect
              x="17"
              y="17"
              width="14"
              height="14"
              transform="rotate(45 24 24)"
              stroke="currentColor"
              stroke-width="0.9"
            />
          </svg>
        </div>

        <div class="vertical-block block-lower">
          <span class="mini-seal">木构</span>
          <p class="vertical-text">斗拱榫卯 · 器宇千秋</p>
        </div>

        <svg class="corner-ornament corner-bottom" viewBox="0 0 36 36" fill="none">
          <path
            d="M2 2 V34 H34 M8 8 V28 H28 M14 16 V22 H20"
            stroke="currentColor"
            stroke-width="1.2"
          />
        </svg>
      </div>
    </aside>

    <!-- 右侧装裱竖栏：双细线 + 回纹角饰 + 竖排题记 -->
    <aside class="margin-rail rail-right">
      <div class="rail-frame">
        <svg class="corner-ornament corner-top" viewBox="0 0 36 36" fill="none">
          <path
            d="M34 34 V2 H2 M28 28 V8 H8 M22 20 V14 H16"
            stroke="currentColor"
            stroke-width="1.2"
          />
        </svg>

        <div class="vertical-block block-upper">
          <span class="mini-seal">典藏</span>
          <p class="vertical-text">一木一石 · 皆为岁月</p>
        </div>

        <div class="lattice-medallion">
          <svg viewBox="0 0 48 48" fill="none">
            <rect x="4" y="4" width="40" height="40" stroke="currentColor" stroke-width="1" />
            <rect x="10" y="10" width="28" height="28" stroke="currentColor" stroke-width="0.9" />
            <path d="M24 4 V44 M4 24 H44" stroke="currentColor" stroke-width="0.8" />
            <rect
              x="17"
              y="17"
              width="14"
              height="14"
              transform="rotate(45 24 24)"
              stroke="currentColor"
              stroke-width="0.9"
            />
          </svg>
        </div>

        <div class="vertical-block block-lower">
          <span class="mini-seal">法式</span>
          <p class="vertical-text">飞檐反宇 · 匠心永续</p>
        </div>

        <svg class="corner-ornament corner-bottom" viewBox="0 0 36 36" fill="none">
          <path
            d="M34 2 V34 H2 M28 8 V28 H8 M22 16 V22 H16"
            stroke="currentColor"
            stroke-width="1.2"
          />
        </svg>
      </div>
    </aside>

    <!-- 淡墨远山剪影（上左） -->
    <svg class="ink-mountain mountain-top-left" viewBox="0 0 420 260" fill="none">
      <defs>
        <linearGradient id="inkFadeLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5d5347" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#5d5347" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M-20 250 C45 160, 95 105, 155 128 C210 148, 250 75, 315 112 C355 135, 388 188, 420 250 Z"
        fill="url(#inkFadeLeft)"
      />
      <path
        d="M-10 255 C55 190, 125 148, 195 178 C255 204, 305 152, 375 255 Z"
        fill="url(#inkFadeLeft)"
      />
    </svg>

    <!-- 淡墨远山与祥云（中右） -->
    <svg class="ink-mountain mountain-mid-right" viewBox="0 0 460 280" fill="none">
      <defs>
        <linearGradient id="inkFadeRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6b5e4f" stop-opacity="0.15" />
          <stop offset="100%" stop-color="#6b5e4f" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M30 270 C100 175, 165 118, 238 145 C300 168, 345 78, 415 118 C442 134, 460 170, 470 270 Z"
        fill="url(#inkFadeRight)"
      />
      <path
        d="M95 198 Q145 184 195 196 T295 192"
        stroke="#8c2d19"
        stroke-opacity="0.12"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </svg>

    <!-- 淡墨远山剪影（下左） -->
    <svg class="ink-mountain mountain-bottom-left" viewBox="0 0 420 240" fill="none">
      <defs>
        <linearGradient id="inkFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5d5347" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#5d5347" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M-15 235 C60 135, 130 98, 200 132 C265 164, 315 108, 410 235 Z"
        fill="url(#inkFadeBottom)"
      />
    </svg>

    <!-- 底部淡雅窗格纹理（下右） -->
    <svg class="lattice-watermark" viewBox="0 0 220 220" fill="none">
      <g stroke="#7d6e5a" stroke-opacity="0.13" stroke-width="1">
        <rect x="12" y="12" width="196" height="196" />
        <rect x="26" y="26" width="168" height="168" />
        <line x1="110" y1="12" x2="110" y2="208" />
        <line x1="12" y1="110" x2="208" y2="110" />
        <circle cx="110" cy="110" r="64" />
        <rect x="65" y="65" width="90" height="90" transform="rotate(45 110 110)" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.scroll-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

/* 两侧古籍卷轴装裱栏 */
.margin-rail {
  position: absolute;
  top: 44px;
  bottom: 44px;
  width: 68px;
  color: rgba(125, 108, 86, 0.42);
}

.rail-left {
  left: clamp(14px, 2.6vw, 48px);
}

.rail-right {
  right: clamp(14px, 2.6vw, 48px);
}

.rail-frame {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 56px 0;
}

/* 细双线边框 */
.rail-left .rail-frame::before,
.rail-right .rail-frame::before {
  content: '';
  position: absolute;
  top: 26px;
  bottom: 26px;
  width: 5px;
  border-left: 1px solid rgba(140, 45, 25, 0.16);
  border-right: 1px solid rgba(133, 119, 107, 0.22);
}

.rail-left .rail-frame::before {
  left: 4px;
}

.rail-right .rail-frame::before {
  right: 4px;
}

.corner-ornament {
  position: absolute;
  width: 30px;
  height: 30px;
  color: rgba(140, 45, 25, 0.28);
}

.rail-left .corner-top {
  top: 0;
  left: 0;
}

.rail-left .corner-bottom {
  bottom: 0;
  left: 0;
}

.rail-right .corner-top {
  top: 0;
  right: 0;
}

.rail-right .corner-bottom {
  bottom: 0;
  right: 0;
}

.vertical-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.mini-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid rgba(140, 45, 25, 0.48);
  color: rgba(140, 45, 25, 0.62);
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0;
  border-radius: 2px;
  background: rgba(246, 242, 234, 0.72);
}

.vertical-text {
  writing-mode: vertical-rl;
  text-orientation: upright;
  font-size: 13px;
  letter-spacing: 6px;
  color: rgba(92, 82, 75, 0.44);
  user-select: none;
}

.lattice-medallion {
  width: 34px;
  height: 34px;
  color: rgba(140, 45, 25, 0.22);
}

/* 淡墨远山与窗格纹理 */
.ink-mountain {
  position: absolute;
  width: clamp(260px, 28vw, 440px);
  height: auto;
}

.mountain-top-left {
  top: 60px;
  left: -30px;
}

.mountain-mid-right {
  top: 40%;
  right: -40px;
}

.mountain-bottom-left {
  bottom: 90px;
  left: -30px;
}

.lattice-watermark {
  position: absolute;
  right: clamp(20px, 3vw, 60px);
  bottom: 70px;
  width: clamp(140px, 14vw, 210px);
  height: auto;
}

/* 中等及小屏幕自动隐藏左右装裱栏，避免遮挡主体内容 */
@media (max-width: 1320px) {
  .margin-rail {
    display: none;
  }
}

@media (max-width: 900px) {
  .ink-mountain,
  .lattice-watermark {
    opacity: 0.55;
  }
}
</style>
