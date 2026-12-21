<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import {
  gameStages,
  dovetailPieces,
  beamPieces,
  dougongParts,
  dougongTrayParts
} from '../../data/timberGameData'
import { playWoodSound } from '../../utils/woodSound'

const router = useRouter()

// 全局关卡状态
const currentStage = ref(1)
const clearedStages = ref({ 1: false, 2: false, 3: false })
const soundEnabled = ref(true)
const feedback = ref({ type: 'info', text: '' })

const clearedCount = computed(
  () => Object.values(clearedStages.value).filter(Boolean).length
)
const allCleared = computed(() => clearedCount.value === 3)
const activeStageMeta = computed(
  () => gameStages.find((s) => s.id === currentStage.value) || gameStages[0]
)

// ==================== 第 1 关：燕尾榫合契 ====================
const s1SelectedId = ref('straight')
const s1Rotation = ref(0)
const s1Status = ref('idle') // 'idle' | 'bumping' | 'fitted'

const s1Piece = computed(
  () => dovetailPieces.find((p) => p.id === s1SelectedId.value) || dovetailPieces[0]
)

function selectS1Piece(piece) {
  if (s1Status.value === 'fitted') return
  s1SelectedId.value = piece.id
  s1Rotation.value = piece.initialRotation
  feedback.value = {
    type: 'info',
    text: `已取「${piece.name}」（${piece.hint}），可旋转对正后点击「推入合契」。`
  }
  playWoodSound('tap', soundEnabled.value)
}

function rotateS1(delta) {
  if (s1Status.value === 'fitted') return
  s1Rotation.value = (s1Rotation.value + delta + 360) % 360
  playWoodSound('rotate', soundEnabled.value)
}

function attemptFitS1() {
  if (s1Status.value === 'fitted' || s1Status.value === 'bumping') return
  const piece = s1Piece.value

  if (piece.id !== 'dovetail') {
    triggerS1Bump(piece.errorTip)
    return
  }

  if (s1Rotation.value % 360 !== 0) {
    triggerS1Bump(
      `榫形选对了！但燕尾榫头当前朝向 ${s1Rotation.value}°，尚未对正左侧卯眼，请点击旋转至 0°。`
    )
    return
  }

  s1Status.value = 'fitted'
  clearedStages.value[1] = true
  feedback.value = {
    type: 'success',
    text: '严丝合缝！燕尾梯形斜角已触发机械自锁，横向拉力测试安然通过。'
  }
  playWoodSound('fit', soundEnabled.value)
}

function triggerS1Bump(msg) {
  s1Status.value = 'bumping'
  feedback.value = { type: 'error', text: msg }
  playWoodSound('bump', soundEnabled.value)
  setTimeout(() => {
    if (s1Status.value === 'bumping') s1Status.value = 'idle'
  }, 460)
}

// ==================== 第 2 关：梁柱穿插落销 ====================
const s2Phase = ref('beam') // 'beam' | 'pin' | 'done'
const s2SelectedId = ref('solid')
const s2Rotation = ref(0)
const s2Bumping = ref(false)
const s2PinHits = ref(0) // 0 -> 3 锤
const s2MalletStrike = ref(false)

const s2Piece = computed(
  () => beamPieces.find((p) => p.id === s2SelectedId.value) || beamPieces[0]
)

const s2PinCenterY = computed(() => {
  // 0 锤悬于柱顶上方，每锤下压 18px，第 3 锤齐平锁死于柱头 y=82
  return 76 + s2PinHits.value * 18
})

function selectS2Piece(piece) {
  if (s2Phase.value !== 'beam') return
  s2SelectedId.value = piece.id
  s2Rotation.value = piece.initialRotation
  feedback.value = {
    type: 'info',
    text: `已取「${piece.name}」（${piece.hint}），调至水平后穿入立柱卯眼。`
  }
  playWoodSound('tap', soundEnabled.value)
}

function rotateS2(delta) {
  if (s2Phase.value !== 'beam') return
  s2Rotation.value = (s2Rotation.value + delta + 360) % 360
  playWoodSound('rotate', soundEnabled.value)
}

function attemptFitS2Beam() {
  if (s2Phase.value !== 'beam' || s2Bumping.value) return
  const piece = s2Piece.value

  if (piece.id !== 'notched') {
    triggerS2Bump(piece.errorTip)
    return
  }

  if (s2Rotation.value % 180 !== 0) {
    triggerS2Bump('暗槽穿插枋目前呈竖直状态，请旋转 90° 调至水平后再贯入立柱！')
    return
  }

  s2Phase.value = 'pin'
  s2PinHits.value = 0
  feedback.value = {
    type: 'info',
    text: '穿插枋已精准贯通立柱！接下来连续点击「木槌落销」3 下，敲入木楔彻底锁死。'
  }
  playWoodSound('fit', soundEnabled.value)
}

function triggerS2Bump(msg) {
  s2Bumping.value = true
  feedback.value = { type: 'error', text: msg }
  playWoodSound('bump', soundEnabled.value)
  setTimeout(() => {
    s2Bumping.value = false
  }, 460)
}

function strikeS2Pin() {
  if (s2Phase.value !== 'pin') return
  s2PinHits.value = Math.min(3, s2PinHits.value + 1)
  s2MalletStrike.value = true
  playWoodSound('mallet', soundEnabled.value)

  setTimeout(() => {
    s2MalletStrike.value = false
  }, 220)

  if (s2PinHits.value >= 3) {
    s2Phase.value = 'done'
    clearedStages.value[2] = true
    feedback.value = {
      type: 'success',
      text: '三锤落定！锥形木销将立柱与横梁牢牢咬死，全程零铁钉、刚柔并济。'
    }
    setTimeout(() => playWoodSound('win', soundEnabled.value), 160)
  } else {
    feedback.value = {
      type: 'info',
      text: `木楔已敲入 ${s2PinHits.value} / 3 步，继续落槌将其彻底压实！`
    }
  }
}

// ==================== 第 3 关：筑造斗拱 + 千年地震试炼 ====================
const s3PlacedIds = ref([])
const s3WrongId = ref('')
const s3Quaking = ref(false)
const s3QuakePassed = ref(false)
const s3EnergyAbsorbed = ref(0)
const s3WavePoints = ref('40,24 600,24')
const s3Offsets = ref({
  base: 0,
  ludou: 0,
  huagong: 0,
  sandou: 0,
  mangong: 0,
  liaoyanfang: 0
})

let quakeRafId = null

const s3AllPlaced = computed(() => s3PlacedIds.value.length === dougongParts.length)
const s3NextExpected = computed(() => dougongParts[s3PlacedIds.value.length] || null)

function isPartPlaced(id) {
  return s3PlacedIds.value.includes(id)
}

function placeDougongPart(part) {
  if (s3Quaking.value || isPartPlaced(part.id)) return
  const expected = s3NextExpected.value
  if (!expected) return

  if (part.id !== expected.id) {
    s3WrongId.value = part.id
    feedback.value = {
      type: 'error',
      text: `受力次序不对！当前应先安放第 ${expected.order} 层的「${expected.name}」（${expected.role}）。`
    }
    playWoodSound('bump', soundEnabled.value)
    setTimeout(() => {
      if (s3WrongId.value === part.id) s3WrongId.value = ''
    }, 450)
    return
  }

  s3PlacedIds.value = [...s3PlacedIds.value, part.id]
  playWoodSound('fit', soundEnabled.value)

  if (s3PlacedIds.value.length === dougongParts.length) {
    feedback.value = {
      type: 'success',
      text: '五层斗拱筑造完成！现在点击「开启 7 级地震试炼」，观察榫卯如何柔韧耗能！'
    }
  } else {
    feedback.value = {
      type: 'info',
      text: `已稳妥安放「${part.name}」：${part.tip}`
    }
  }
}

function stopQuakeLoop() {
  if (quakeRafId !== null) {
    cancelAnimationFrame(quakeRafId)
    quakeRafId = null
  }
  s3Quaking.value = false
  s3Offsets.value = {
    base: 0,
    ludou: 0,
    huagong: 0,
    sandou: 0,
    mangong: 0,
    liaoyanfang: 0
  }
  s3WavePoints.value = '40,24 600,24'
}

function startEarthquakeTest() {
  if (!s3AllPlaced.value || s3Quaking.value) return
  stopQuakeLoop()
  s3Quaking.value = true
  s3QuakePassed.value = false
  s3EnergyAbsorbed.value = 0
  feedback.value = {
    type: 'info',
    text: '7 级横波冲击中！注意观察底部柱头剧烈摇晃时，各层斗拱如何错动吸能稳住上梁…'
  }
  playWoodSound('quake', soundEnabled.value)

  const durationMs = 3600
  const startTime = performance.now()
  let lastRumbleSec = 0

  function step(now) {
    const elapsed = now - startTime
    const progress = Math.min(1, elapsed / durationMs)
    const t = elapsed / 1000
    const env = Math.sin(progress * Math.PI)

    if (t - lastRumbleSec > 0.72 && progress < 0.85) {
      lastRumbleSec = t
      playWoodSound('quake', soundEnabled.value)
    }

    // 真实古建斗拱逐层减震相位差与振幅衰减模型
    s3Offsets.value = {
      base: Math.sin(t * 21) * 18 * env,
      ludou: Math.sin(t * 21 - 0.36) * 13.5 * env,
      huagong: Math.sin(t * 21 - 0.74) * 9.5 * env,
      sandou: Math.sin(t * 21 - 1.12) * 6.5 * env,
      mangong: Math.sin(t * 21 - 1.52) * 4 * env,
      liaoyanfang: Math.sin(t * 21 - 1.9) * 1.9 * env
    }

    s3EnergyAbsorbed.value = Math.round(78 + 16 * Math.sin(progress * Math.PI * 0.5))

    // 绘制实时地震波折线
    const pts = []
    const samples = 44
    for (let i = 0; i <= samples; i++) {
      const ratio = i / samples
      const x = 40 + ratio * 560
      const localEnv = Math.sin(ratio * Math.PI) * env
      const y = 24 + Math.sin(ratio * 24 - t * 22) * 16 * localEnv
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
    }
    s3WavePoints.value = pts.join(' ')

    if (progress < 1) {
      quakeRafId = requestAnimationFrame(step)
    } else {
      stopQuakeLoop()
      s3EnergyAbsorbed.value = 94
      s3QuakePassed.value = true
      clearedStages.value[3] = true
      feedback.value = {
        type: 'success',
        text: '试炼通关！斗拱榫卯层间微滑耗散了 94% 剪切能量，檐梁稳如磐石——这正是应县木塔屹立千年的秘密。'
      }
      playWoodSound('win', soundEnabled.value)
    }
  }

  quakeRafId = requestAnimationFrame(step)
}

// ==================== 关卡切换与重置 ====================
function switchStage(stageId) {
  stopQuakeLoop()
  currentStage.value = stageId
  feedback.value = { type: 'info', text: '' }
  playWoodSound('tap', soundEnabled.value)
}

function resetCurrentStage() {
  stopQuakeLoop()
  feedback.value = { type: 'info', text: '已重置本关木料，可重新演练。' }
  if (currentStage.value === 1) {
    s1SelectedId.value = 'straight'
    s1Rotation.value = 0
    s1Status.value = 'idle'
  } else if (currentStage.value === 2) {
    s2Phase.value = 'beam'
    s2SelectedId.value = 'solid'
    s2Rotation.value = 0
    s2PinHits.value = 0
    s2Bumping.value = false
  } else {
    s3PlacedIds.value = []
    s3WrongId.value = ''
    s3QuakePassed.value = false
    s3EnergyAbsorbed.value = 0
  }
  playWoodSound('tap', soundEnabled.value)
}

function goNextStage() {
  if (currentStage.value < 3) {
    switchStage(currentStage.value + 1)
  }
}

function goToWoodenPagoda() {
  router.push({ name: 'building-detail', params: { id: 'yingxian-muta' } })
}

onBeforeUnmount(() => {
  stopQuakeLoop()
})
</script>

<template>
  <section class="timber-game" aria-label="木构工坊榫卯与斗拱互动小游戏">
    <div class="game-inner">
      <!-- 顶部关卡导览条与工坊工具栏 -->
      <div class="workshop-topbar">
        <div class="stage-tabs" role="tablist" aria-label="选择木构试炼关卡">
          <button
            v-for="stage in gameStages"
            :key="stage.id"
            type="button"
            role="tab"
            :aria-selected="currentStage === stage.id"
            :class="[
              'stage-tab',
              {
                'is-active': currentStage === stage.id,
                'is-cleared': clearedStages[stage.id]
              }
            ]"
            @click="switchStage(stage.id)"
          >
            <span class="stage-numeral">{{ stage.numeral }}</span>
            <span class="stage-text">
              <strong>{{ stage.title }}</strong>
              <small>{{ stage.subtitle }}</small>
            </span>
            <span v-if="clearedStages[stage.id]" class="stage-check" aria-label="已通关">
              契
            </span>
          </button>
        </div>

        <div class="workshop-tools">
          <span :class="['mastery-pill', { 'is-done': allCleared }]">
            {{ allCleared ? '大木作巧匠 · 3/3 圆满' : `营造进度 ${clearedCount} / 3` }}
          </span>
          <button
            type="button"
            class="tool-btn"
            @click="soundEnabled = !soundEnabled"
          >
            木声：{{ soundEnabled ? '开' : '关' }}
          </button>
          <button type="button" class="tool-btn" @click="resetCurrentStage">
            重玩本关
          </button>
        </div>
      </div>

      <!-- 主体案台：左交互木作画幅 + 右操控与营造解说 -->
      <div class="workshop-body">
        <!-- 左侧木作案台画布 -->
        <div class="bench-canvas-wrap">
          <!-- ===== 第 1 关画布：燕尾榫合契 ===== -->
          <svg
            v-if="currentStage === 1"
            class="bench-svg"
            viewBox="0 0 640 320"
            role="img"
            aria-label="燕尾榫合契交互画布"
          >
            <defs>
              <linearGradient id="gWoodBase" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#dfb882" />
                <stop offset="55%" stop-color="#c69357" />
                <stop offset="100%" stop-color="#ab763b" />
              </linearGradient>
              <linearGradient id="gWoodTenon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ebd0a2" />
                <stop offset="55%" stop-color="#d4a466" />
                <stop offset="100%" stop-color="#ba8547" />
              </linearGradient>
              <linearGradient id="gMortiseDark" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#5d3919" />
                <stop offset="100%" stop-color="#7c4e24" />
              </linearGradient>
            </defs>

            <!-- 案台网格与中轴基准线 -->
            <line x1="28" y1="160" x2="612" y2="160" class="bench-axis" />
            <text x="72" y="78" class="bench-label">卯木（左侧固定梁）</text>
            <text x="418" y="78" class="bench-label">榫木（待嵌合构件）</text>

            <!-- 梯形燕尾卯眼暗槽背景 -->
            <polygon
              points="244,122 306,138 306,182 244,198"
              fill="url(#gMortiseDark)"
            />
            <polygon
              v-if="s1Status !== 'fitted'"
              points="244,122 304,138 304,182 244,198"
              fill="none"
              stroke="#e5c38b"
              stroke-width="1.3"
              stroke-dasharray="4 3"
            />

            <!-- 左侧固定卯木（掏出精确梯形燕尾槽） -->
            <path
              d="M64 96 H304 V138 L244 122 V198 L304 182 V224 H64 Z"
              fill="url(#gWoodBase)"
              stroke="#6a421e"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <!-- 木纹细线 -->
            <g class="wood-grain">
              <path d="M74 114 Q150 110 230 115" />
              <path d="M74 160 Q140 165 224 158" />
              <path d="M74 206 Q160 202 288 208" />
            </g>

            <!-- 点击卯眼也可直接触发推入 -->
            <rect
              x="236"
              y="112"
              width="78"
              height="96"
              fill="transparent"
              style="cursor: pointer"
              @click="attemptFitS1"
            />

            <!-- 右侧可旋转、可推入的榫木 -->
            <g
              :class="['tenon-group', `is-${s1Status}`]"
              :style="{
                transform: `translate(${
                  s1Status === 'fitted' ? 350 : s1Status === 'bumping' ? 410 : 454
                }px, 160px) rotate(${s1Rotation}deg)`
              }"
            >
              <!-- 梯形燕尾榫 -->
              <path
                v-if="s1SelectedId === 'dovetail'"
                d="M-106 -38 L-46 -22 V-64 H94 V64 H-46 V22 L-106 38 Z"
                fill="url(#gWoodTenon)"
                stroke="#6a421e"
                stroke-width="2"
                stroke-linejoin="round"
              />
              <!-- 直方榫 -->
              <path
                v-else-if="s1SelectedId === 'straight'"
                d="M-106 -22 H-46 V-64 H94 V64 H-46 V22 H-106 Z"
                fill="url(#gWoodTenon)"
                stroke="#6a421e"
                stroke-width="2"
                stroke-linejoin="round"
              />
              <!-- 阶梯契 -->
              <path
                v-else
                d="M-106 -38 H-74 V-6 H-46 V-64 H94 V64 H-46 V32 H-106 Z"
                fill="url(#gWoodTenon)"
                stroke="#6a421e"
                stroke-width="2"
                stroke-linejoin="round"
              />
              <!-- 榫木木纹 -->
              <g class="wood-grain">
                <path d="M-32 -42 Q30 -46 82 -40" />
                <path d="M-32 4 Q28 8 82 2" />
                <path d="M-32 44 Q24 40 82 46" />
              </g>
            </g>

            <!-- 通关拉力测试双向箭头与朱砂「契合」印 -->
            <g v-if="s1Status === 'fitted'" class="fit-celebration">
              <path
                d="M148 258 H418 M148 258 L160 252 M148 258 L160 264 M418 258 L406 252 M418 258 L406 264"
                stroke="#8c2d19"
                stroke-width="1.6"
              />
              <text x="283" y="280" text-anchor="middle" class="fit-note">
                水平拉力自锁测试通过 · 越拉越紧
              </text>
              <g transform="translate(520, 44) rotate(-8)">
                <rect
                  x="0"
                  y="0"
                  width="64"
                  height="64"
                  rx="4"
                  fill="rgba(252,248,240,0.9)"
                  stroke="#a8251a"
                  stroke-width="3"
                />
                <text x="32" y="39" text-anchor="middle" class="stamp-big">契合</text>
              </g>
            </g>
          </svg>

          <!-- ===== 第 2 关画布：梁柱穿插落销 ===== -->
          <svg
            v-else-if="currentStage === 2"
            class="bench-svg"
            viewBox="0 0 640 320"
            role="img"
            aria-label="梁柱穿插落销交互画布"
          >
            <defs>
              <linearGradient id="gColWood" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#c38e52" />
                <stop offset="50%" stop-color="#dfb882" />
                <stop offset="100%" stop-color="#a87339" />
              </linearGradient>
              <linearGradient id="gBeamWood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ebd0a2" />
                <stop offset="100%" stop-color="#be894a" />
              </linearGradient>
              <linearGradient id="gPinWood" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#9e4d29" />
                <stop offset="100%" stop-color="#6b3016" />
              </linearGradient>
            </defs>

            <line x1="36" y1="176" x2="604" y2="176" class="bench-axis" />
            <text x="36" y="34" class="bench-label">
              {{
                s2Phase === 'beam'
                  ? '第一步：选横梁并调水平贯入立柱'
                  : s2Phase === 'pin'
                    ? '第二步：点击木槌敲入木销锁死节点'
                    : '零铁钉梁柱节点锁固完成'
              }}
            </text>

            <!-- 立柱中段暗槽底色 -->
            <rect x="276" y="150" width="88" height="52" fill="#5b3717" />

            <!-- 穿插枋（第 1 步在右侧旋转，第 2 步平滑贯入立柱中央） -->
            <g
              :class="['tenon-group', { 'is-bumping': s2Bumping }]"
              :style="{
                transform: `translate(${
                  s2Phase === 'beam' ? (s2Bumping ? 458 : 495) : 320
                }px, 176px) rotate(${s2Phase === 'beam' ? s2Rotation : 0}deg)`
              }"
            >
              <!-- 暗槽穿插枋（带中央销眼） -->
              <g v-if="s2SelectedId === 'notched'">
                <rect
                  x="-158"
                  y="-24"
                  width="316"
                  height="48"
                  rx="2"
                  fill="url(#gBeamWood)"
                  stroke="#6a421e"
                  stroke-width="2"
                />
                <!-- 中心垂直暗槽与销眼 -->
                <rect
                  x="-12"
                  y="-24"
                  width="24"
                  height="48"
                  fill="#70441f"
                  stroke="#5b3717"
                  stroke-width="1.2"
                />
                <path d="M-142 -8 H-24 M24 -8 H142 M-142 10 H-24 M24 10 H142" class="wood-grain" />
              </g>
              <!-- 无槽实木枋 -->
              <g v-else-if="s2SelectedId === 'solid'">
                <rect
                  x="-158"
                  y="-24"
                  width="316"
                  height="48"
                  rx="2"
                  fill="url(#gBeamWood)"
                  stroke="#6a421e"
                  stroke-width="2"
                />
                <path d="M-140 -6 H140 M-140 10 H140" class="wood-grain" />
              </g>
              <!-- 半截短枋 -->
              <g v-else>
                <rect
                  x="-74"
                  y="-24"
                  width="148"
                  height="48"
                  rx="2"
                  fill="url(#gBeamWood)"
                  stroke="#6a421e"
                  stroke-width="2"
                />
                <path d="M-60 -6 H60 M-60 10 H60" class="wood-grain" />
              </g>
            </g>

            <!-- 立柱上下本体（遮罩在穿插枋前，营造真实“穿柱而过”透视） -->
            <rect
              x="276"
              y="82"
              width="88"
              height="68"
              fill="url(#gColWood)"
              stroke="#6a421e"
              stroke-width="2"
            />
            <rect
              x="276"
              y="202"
              width="88"
              height="84"
              fill="url(#gColWood)"
              stroke="#6a421e"
              stroke-width="2"
            />
            <!-- 立柱底部石柱础 -->
            <rect x="264" y="286" width="112" height="14" fill="#a89e92" stroke="#5c524b" stroke-width="1.4" />
            <!-- 立柱内部销眼透视虚线 -->
            <rect
              x="310"
              y="82"
              width="20"
              height="136"
              fill="none"
              stroke="#5b3717"
              stroke-width="1.2"
              stroke-dasharray="4 3"
              stroke-opacity="0.65"
            />

            <!-- 垂直木销（第 2 步出现，连敲 3 锤逐步落入锁死） -->
            <g
              v-if="s2Phase !== 'beam'"
              class="pin-group"
              :style="{
                transform: `translate(320px, ${s2PinCenterY}px)`,
                cursor: s2Phase === 'pin' ? 'pointer' : 'default'
              }"
              @click="strikeS2Pin"
            >
              <!-- 锥形木销本体 -->
              <polygon
                points="-12,-48 12,-48 8,66 -8,66"
                fill="url(#gPinWood)"
                stroke="#4a200d"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
              <rect x="-17" y="-56" width="34" height="9" rx="2" fill="#8c3f20" stroke="#4a200d" stroke-width="1.6" />
              <!-- 敲击示意箭头（未敲满 3 次时浮动提示） -->
              <g v-if="s2Phase === 'pin'" :class="['mallet-cue', { 'is-strike': s2MalletStrike }]">
                <path d="M0 -72 V-60 M-5 -65 L0 -60 L5 -65" stroke="#8c2d19" stroke-width="2" fill="none" />
              </g>
            </g>

            <!-- 通关印章 -->
            <g v-if="s2Phase === 'done'" class="fit-celebration">
              <g transform="translate(520, 44) rotate(-7)">
                <rect
                  x="0"
                  y="0"
                  width="64"
                  height="64"
                  rx="4"
                  fill="rgba(252,248,240,0.92)"
                  stroke="#a8251a"
                  stroke-width="3"
                />
                <text x="32" y="39" text-anchor="middle" class="stamp-big">锁固</text>
              </g>
              <text x="320" y="316" text-anchor="middle" class="fit-note">
                暗槽贯梁 + 锥形木销 · 全程未用一颗铁钉
              </text>
            </g>
          </svg>

          <!-- ===== 第 3 关画布：筑造五铺作斗拱 + 千年地震试炼 ===== -->
          <svg
            v-else
            class="bench-svg bench-svg-tall"
            viewBox="0 0 640 350"
            role="img"
            aria-label="五铺作斗拱叠构与地震试炼画布"
          >
            <defs>
              <linearGradient id="gDgLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ecd2a6" />
                <stop offset="100%" stop-color="#c69153" />
              </linearGradient>
              <linearGradient id="gDgMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#d8ad72" />
                <stop offset="100%" stop-color="#a87339" />
              </linearGradient>
              <linearGradient id="gDgDark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#bd894e" />
                <stop offset="100%" stop-color="#8b5927" />
              </linearGradient>
            </defs>

            <!-- 背景中轴与斗拱虚线图纸轮廓（引导叠构目标形态） -->
            <line x1="320" y1="22" x2="320" y2="306" class="bench-axis" />
            <path
              v-if="!s3AllPlaced"
              d="M110 88 H530 M144 126 H496 M196 182 H444 M264 214 H376"
              stroke="#9c8b75"
              stroke-width="1"
              stroke-dasharray="4 4"
              stroke-opacity="0.45"
            />
            <text x="28" y="34" class="bench-label">
              {{
                s3Quaking
                  ? '⚡ 7 级横波震动中 · 观察逐层微滑减震'
                  : s3AllPlaced
                    ? '五铺作斗拱已成 · 可随时启动地震试炼'
                    : `已筑 ${s3PlacedIds.length} / 5 层 · 请按受力顺序自下而上选件`
              }}
            </text>

            <!-- 实时耗能读数（地震期间与通关后显示） -->
            <g v-if="s3Quaking || s3QuakePassed" transform="translate(462, 16)">
              <rect
                x="0"
                y="0"
                width="154"
                height="44"
                rx="2"
                fill="rgba(252,248,240,0.9)"
                stroke="#8c2d19"
                stroke-width="1"
              />
              <text x="12" y="18" class="quake-stat-label">榫卯阻尼耗能率</text>
              <text x="12" y="36" class="quake-stat-val">{{ s3EnergyAbsorbed }}% · 上梁安稳</text>
            </g>

            <!-- 底部立柱柱头（随地震剧烈摆动） -->
            <g :style="{ transform: `translateX(${s3Offsets.base}px)` }">
              <rect
                x="276"
                y="256"
                width="88"
                height="52"
                fill="url(#gDgDark)"
                stroke="#5d3919"
                stroke-width="2"
              />
              <rect
                x="266"
                y="248"
                width="108"
                height="10"
                fill="#b88449"
                stroke="#5d3919"
                stroke-width="1.6"
              />
              <text x="320" y="287" text-anchor="middle" class="part-tag-light">宫殿立柱柱头</text>
            </g>

            <!-- 第 1 层：坐斗（栌斗） -->
            <g
              v-if="isPartPlaced('ludou')"
              :style="{ transform: `translateX(${s3Offsets.ludou}px)` }"
            >
              <g class="dg-tier">
                <polygon
                  points="262,208 378,208 364,248 276,248"
                  fill="url(#gDgMid)"
                  stroke="#5d3919"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <!-- 十字卯口 -->
                <rect x="304" y="208" width="32" height="16" fill="#6b411c" />
                <line x1="268" y1="224" x2="372" y2="224" stroke="#6b411c" stroke-width="1.2" />
              </g>
            </g>

            <!-- 第 2 层：华拱（底层弓臂） -->
            <g
              v-if="isPartPlaced('huagong')"
              :style="{ transform: `translateX(${s3Offsets.huagong}px)` }"
            >
              <g class="dg-tier">
                <path
                  d="M196 178 H444 C444 196, 434 206, 412 208 H228 C206 206, 196 196, 196 178 Z"
                  fill="url(#gDgLight)"
                  stroke="#5d3919"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <line x1="214" y1="192" x2="426" y2="192" class="wood-grain" />
              </g>
            </g>

            <!-- 第 3 层：三枚散斗（交互斗） -->
            <g
              v-if="isPartPlaced('sandou')"
              :style="{ transform: `translateX(${s3Offsets.sandou}px)` }"
            >
              <g class="dg-tier">
                <polygon points="198,158 242,158 235,178 205,178" fill="url(#gDgDark)" stroke="#5d3919" stroke-width="1.8" />
                <polygon points="296,158 344,158 337,178 303,178" fill="url(#gDgDark)" stroke="#5d3919" stroke-width="1.8" />
                <polygon points="398,158 442,158 435,178 405,178" fill="url(#gDgDark)" stroke="#5d3919" stroke-width="1.8" />
              </g>
            </g>

            <!-- 第 4 层：慢拱（二层阔翼挑臂） -->
            <g
              v-if="isPartPlaced('mangong')"
              :style="{ transform: `translateX(${s3Offsets.mangong}px)` }"
            >
              <g class="dg-tier">
                <path
                  d="M142 126 H498 C498 145, 484 156, 460 158 H180 C156 156, 142 145, 142 126 Z"
                  fill="url(#gDgLight)"
                  stroke="#5d3919"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <line x1="164" y1="142" x2="476" y2="142" class="wood-grain" />
                <!-- 拱端小齐心斗 -->
                <polygon points="150,112 184,112 179,126 155,126" fill="url(#gDgMid)" stroke="#5d3919" stroke-width="1.6" />
                <polygon points="300,112 340,112 335,126 305,126" fill="url(#gDgMid)" stroke="#5d3919" stroke-width="1.6" />
                <polygon points="456,112 490,112 485,126 461,126" fill="url(#gDgMid)" stroke="#5d3919" stroke-width="1.6" />
              </g>
            </g>

            <!-- 第 5 层：撩檐枋与檐檩（强震下几乎岿然不动） -->
            <g
              v-if="isPartPlaced('liaoyanfang')"
              :style="{ transform: `translateX(${s3Offsets.liaoyanfang}px)` }"
            >
              <g class="dg-tier">
                <rect
                  x="96"
                  y="84"
                  width="448"
                  height="28"
                  rx="2"
                  fill="url(#gDgMid)"
                  stroke="#5d3919"
                  stroke-width="2"
                />
                <!-- 飞檐檩条轮廓 -->
                <path
                  d="M66 84 C150 64, 490 64, 574 84 Z"
                  fill="rgba(140, 45, 25, 0.16)"
                  stroke="#8c2d19"
                  stroke-width="1.6"
                />
                <line x1="112" y1="98" x2="528" y2="98" class="wood-grain" />
              </g>
            </g>

            <!-- 底部实时地震仪波形条 -->
            <g transform="translate(0, 302)">
              <rect x="36" y="4" width="568" height="40" rx="2" fill="rgba(44, 38, 35, 0.05)" />
              <polyline
                :points="s3WavePoints"
                fill="none"
                :stroke="s3Quaking ? '#a8251a' : 'rgba(133,119,107,0.4)'"
                :stroke-width="s3Quaking ? 2 : 1.1"
              />
              <text x="46" y="18" class="seismo-label">
                {{ s3Quaking ? 'SEISMOGRAPH · 7.0 级模拟地震波' : '地基地震波监测线' }}
              </text>
            </g>

            <!-- 地震通关印章 -->
            <g v-if="s3QuakePassed" class="fit-celebration" transform="translate(46, 56) rotate(-8)">
              <rect
                x="0"
                y="0"
                width="74"
                height="74"
                rx="4"
                fill="rgba(252,248,240,0.94)"
                stroke="#a8251a"
                stroke-width="3"
              />
              <text x="37" y="34" text-anchor="middle" class="stamp-med">历震</text>
              <text x="37" y="58" text-anchor="middle" class="stamp-med">不倒</text>
            </g>
          </svg>
        </div>

        <!-- 右侧：操作盘与营造秘诀 -->
        <div class="bench-controls">
          <div class="stage-brief">
            <span class="brief-eyebrow">
              第 {{ activeStageMeta.numeral }} 关 · {{ activeStageMeta.subtitle }}
            </span>
            <h3>{{ activeStageMeta.title }}</h3>
            <p class="brief-goal">{{ activeStageMeta.goal }}</p>
          </div>

          <!-- 动态反馈提示条 -->
          <div
            v-if="feedback.text"
            :class="['feedback-bar', `is-${feedback.type}`]"
            role="status"
          >
            {{ feedback.text }}
          </div>

          <!-- === 第 1 关操控区 === -->
          <div v-if="currentStage === 1" class="control-block">
            <span class="control-label">1. 挑选榫头木料</span>
            <div class="piece-grid">
              <button
                v-for="p in dovetailPieces"
                :key="p.id"
                type="button"
                :disabled="s1Status === 'fitted'"
                :class="['piece-btn', { 'is-selected': s1SelectedId === p.id }]"
                @click="selectS1Piece(p)"
              >
                <strong>{{ p.name }}</strong>
                <small>{{ p.hint }}</small>
              </button>
            </div>

            <span class="control-label">
              2. 旋转对正角度（当前 {{ s1Rotation }}°）
            </span>
            <div class="action-row">
              <button
                type="button"
                class="secondary-btn"
                :disabled="s1Status === 'fitted'"
                @click="rotateS1(-90)"
              >
                ↺ 左转 90°
              </button>
              <button
                type="button"
                class="secondary-btn"
                :disabled="s1Status === 'fitted'"
                @click="rotateS1(90)"
              >
                ↻ 右转 90°
              </button>
              <button
                v-if="s1Status !== 'fitted'"
                type="button"
                class="primary-btn"
                @click="attemptFitS1"
              >
                推入合契
              </button>
              <button
                v-else
                type="button"
                class="primary-btn"
                @click="goNextStage"
              >
                下一关：梁柱落销 →
              </button>
            </div>
          </div>

          <!-- === 第 2 关操控区 === -->
          <div v-else-if="currentStage === 2" class="control-block">
            <template v-if="s2Phase === 'beam'">
              <span class="control-label">1. 挑选穿插枋木料</span>
              <div class="piece-grid">
                <button
                  v-for="p in beamPieces"
                  :key="p.id"
                  type="button"
                  :class="['piece-btn', { 'is-selected': s2SelectedId === p.id }]"
                  @click="selectS2Piece(p)"
                >
                  <strong>{{ p.name }}</strong>
                  <small>{{ p.hint }}</small>
                </button>
              </div>

              <span class="control-label">
                2. 调至水平穿入立柱（当前 {{ s2Rotation }}°）
              </span>
              <div class="action-row">
                <button type="button" class="secondary-btn" @click="rotateS2(90)">
                  ↻ 旋转 90°
                </button>
                <button type="button" class="primary-btn" @click="attemptFitS2Beam">
                  穿梁入柱
                </button>
              </div>
            </template>

            <template v-else-if="s2Phase === 'pin'">
              <span class="control-label">
                第二步：垂直敲入锥形木销（已敲 {{ s2PinHits }} / 3 锤）
              </span>
              <div class="pin-progress">
                <span
                  v-for="n in 3"
                  :key="n"
                  :class="['pin-dot', { 'is-hit': n <= s2PinHits }]"
                />
              </div>
              <div class="action-row">
                <button type="button" class="primary-btn is-wide" @click="strikeS2Pin">
                  木槌落销（第 {{ s2PinHits + 1 }} 锤）
                </button>
              </div>
            </template>

            <template v-else>
              <div class="action-row">
                <button type="button" class="primary-btn is-wide" @click="goNextStage">
                  进入终关：筑造斗拱与地震试炼 →
                </button>
              </div>
            </template>
          </div>

          <!-- === 第 3 关操控区 === -->
          <div v-else class="control-block">
            <span class="control-label">
              按自下而上的真实受力次序，依次点击安放斗拱构件（{{ s3PlacedIds.length }} / 5）
            </span>

            <div class="dougong-tray">
              <button
                v-for="part in dougongTrayParts"
                :key="part.id"
                type="button"
                :disabled="isPartPlaced(part.id) || s3Quaking"
                :class="[
                  'tray-card',
                  {
                    'is-placed': isPartPlaced(part.id),
                    'is-wrong': s3WrongId === part.id
                  }
                ]"
                @click="placeDougongPart(part)"
              >
                <div class="tray-card-top">
                  <strong>{{ part.name }}</strong>
                  <span v-if="isPartPlaced(part.id)" class="placed-tag">已安放</span>
                </div>
                <small>{{ part.role }}</small>
              </button>
            </div>

            <div class="action-row">
              <button
                type="button"
                class="primary-btn is-wide"
                :disabled="!s3AllPlaced || s3Quaking"
                @click="startEarthquakeTest"
              >
                {{
                  s3Quaking
                    ? '7 级地震冲击试炼中…'
                    : s3QuakePassed
                      ? '再试一次 7 级地震 ⚡'
                      : '开启 7 级地震试炼 ⚡'
                }}
              </button>
              <button
                v-if="s3QuakePassed"
                type="button"
                class="secondary-btn"
                @click="goToWoodenPagoda"
              >
                实景探访应县木塔 ↗
              </button>
            </div>
          </div>

          <!-- 底部工匠通识小贴士 -->
          <div class="craft-note">
            <span class="note-tag">营造原理</span>
            <p>{{ activeStageMeta.knowledge }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timber-game {
  width: 100%;
  padding: 6px 0 96px;
}

.game-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 48px);
}

/* 顶部关卡栏 */
.workshop-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 24px;
  padding-bottom: 22px;
  border-bottom: 1px solid rgba(133, 119, 107, 0.28);
  margin-bottom: 30px;
}

.stage-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.stage-tab {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  padding: 10px 16px;
  background: rgba(252, 250, 245, 0.55);
  border: 1px solid rgba(133, 119, 107, 0.26);
  border-radius: 2px;
  cursor: pointer;
  text-align: left;
  color: var(--color-ink-muted);
  transition: all 0.24s ease;
}

.stage-tab:hover {
  border-color: rgba(140, 45, 25, 0.45);
  color: var(--color-ink);
}

.stage-tab.is-active {
  background: #fcfaf5;
  border-color: var(--color-primary);
  color: var(--color-ink);
  box-shadow: 0 8px 20px rgba(140, 45, 25, 0.1);
}

.stage-numeral {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid rgba(133, 119, 107, 0.4);
  font-size: 13px;
  font-weight: 700;
  color: var(--color-ink-muted);
}

.stage-tab.is-active .stage-numeral {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fcf7ee;
}

.stage-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.stage-text strong {
  font-size: 14px;
  letter-spacing: 1.2px;
}

.stage-text small {
  font-size: 11px;
  color: var(--color-ink-light);
}

.stage-check {
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #a8251a;
  color: #a8251a;
  font-size: 11px;
  font-weight: 700;
  border-radius: 2px;
  transform: rotate(-6deg);
}

.workshop-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.mastery-pill {
  padding: 5px 12px;
  font-size: 12px;
  letter-spacing: 1.2px;
  color: var(--color-ink-muted);
  border-bottom: 1px solid rgba(133, 119, 107, 0.35);
}

.mastery-pill.is-done {
  color: var(--color-primary);
  font-weight: 700;
  border-color: var(--color-primary);
}

.tool-btn {
  padding: 7px 13px;
  background: transparent;
  border: 1px solid rgba(133, 119, 107, 0.35);
  border-radius: 2px;
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--color-ink-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tool-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* 主体双栏案台 */
.workshop-body {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: clamp(26px, 4vw, 52px);
  align-items: start;
}

.bench-canvas-wrap {
  position: relative;
  background:
    radial-gradient(circle at 50% 45%, rgba(252, 249, 242, 0.92), rgba(238, 229, 213, 0.65));
  border-top: 2px solid rgba(140, 45, 25, 0.35);
  border-bottom: 1px solid rgba(133, 119, 107, 0.3);
  padding: 16px 12px;
}

.bench-svg {
  width: 100%;
  height: auto;
  display: block;
  user-select: none;
}

.bench-axis {
  stroke: rgba(133, 119, 107, 0.38);
  stroke-width: 1;
  stroke-dasharray: 5 5;
}

.bench-label {
  font-size: 12px;
  fill: #6c5e52;
  letter-spacing: 1.5px;
}

.wood-grain {
  fill: none;
  stroke: rgba(93, 57, 25, 0.24);
  stroke-width: 1.1;
  stroke-linecap: round;
}

/* 榫木推入与旋转平滑动画 */
.tenon-group {
  transition: transform 0.42s cubic-bezier(0.22, 1.18, 0.36, 1);
}

.tenon-group.is-bumping {
  transition: transform 0.16s ease-out;
}

.pin-group {
  transition: transform 0.22s cubic-bezier(0.22, 1.28, 0.36, 1);
}

.mallet-cue {
  animation: floatDown 1.1s ease-in-out infinite;
}

.mallet-cue.is-strike {
  transform: translateY(10px);
}

@keyframes floatDown {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(6px);
  }
}

.dg-tier {
  animation: dropSettle 0.38s cubic-bezier(0.22, 1.25, 0.36, 1);
}

@keyframes dropSettle {
  from {
    opacity: 0;
    transform: translateY(-22px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fit-celebration {
  animation: stampPop 0.45s cubic-bezier(0.22, 1.35, 0.36, 1);
}

@keyframes stampPop {
  0% {
    opacity: 0;
    transform: scale(1.25);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.fit-note {
  font-size: 12.5px;
  fill: #8c2d19;
  font-weight: 600;
  letter-spacing: 1.5px;
}

.stamp-big {
  font-size: 24px;
  fill: #a8251a;
  font-weight: 700;
  letter-spacing: 2px;
}

.stamp-med {
  font-size: 20px;
  fill: #a8251a;
  font-weight: 700;
  letter-spacing: 2px;
}

.part-tag-light {
  font-size: 11px;
  fill: rgba(252, 245, 232, 0.85);
  letter-spacing: 1.5px;
}

.seismo-label {
  font-size: 10.5px;
  fill: #7d6f63;
  letter-spacing: 1px;
}

.quake-stat-label {
  font-size: 10.5px;
  fill: #6c5e52;
  letter-spacing: 1px;
}

.quake-stat-val {
  font-size: 13px;
  fill: #8c2d19;
  font-weight: 700;
  letter-spacing: 0.8px;
}

/* 右侧操作盘 */
.bench-controls {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.brief-eyebrow {
  display: block;
  font-size: 12px;
  letter-spacing: 2.2px;
  color: var(--color-primary);
  margin-bottom: 6px;
}

.stage-brief h3 {
  font-size: clamp(22px, 2.3vw, 28px);
  font-weight: 700;
  letter-spacing: 3px;
  color: var(--color-ink);
  margin-bottom: 8px;
}

.brief-goal {
  font-size: 14px;
  line-height: 1.78;
  color: var(--color-ink-muted);
}

.feedback-bar {
  padding: 11px 14px;
  font-size: 13px;
  line-height: 1.65;
  border-left: 3px solid var(--color-ink-light);
  background: rgba(252, 250, 245, 0.8);
  color: var(--color-ink-muted);
}

.feedback-bar.is-error {
  border-left-color: #b53226;
  background: rgba(181, 50, 38, 0.08);
  color: #8f2218;
}

.feedback-bar.is-success {
  border-left-color: #2f6b4f;
  background: rgba(47, 107, 79, 0.09);
  color: #24543d;
  font-weight: 600;
}

.control-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.control-label {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 1.4px;
  color: var(--color-ink);
}

.piece-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.piece-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 11px 12px;
  background: rgba(252, 250, 245, 0.65);
  border: 1px solid rgba(133, 119, 107, 0.3);
  border-radius: 2px;
  cursor: pointer;
  text-align: left;
  color: var(--color-ink);
  transition: all 0.2s ease;
}

.piece-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
}

.piece-btn.is-selected {
  background: rgba(140, 45, 25, 0.09);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.piece-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.piece-btn strong {
  font-size: 13.5px;
  letter-spacing: 1px;
}

.piece-btn small {
  font-size: 11px;
  color: var(--color-ink-light);
  line-height: 1.4;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.primary-btn {
  padding: 10px 22px;
  background: var(--color-primary);
  color: #fcf7ee;
  border: none;
  border-radius: 2px;
  font-size: 13.5px;
  letter-spacing: 1.8px;
  cursor: pointer;
  transition: all 0.22s ease;
}

.primary-btn.is-wide {
  flex: 1 1 220px;
}

.primary-btn:hover:not(:disabled) {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
}

.primary-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.secondary-btn {
  padding: 9px 14px;
  background: transparent;
  border: 1px solid rgba(133, 119, 107, 0.4);
  border-radius: 2px;
  font-size: 13px;
  letter-spacing: 1px;
  color: var(--color-ink-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}

.secondary-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.secondary-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* 第 2 关落销进度点 */
.pin-progress {
  display: flex;
  gap: 10px;
}

.pin-dot {
  flex: 1;
  height: 6px;
  background: rgba(133, 119, 107, 0.22);
  border-radius: 2px;
  transition: background 0.25s ease;
}

.pin-dot.is-hit {
  background: var(--color-primary);
}

/* 第 3 关斗拱木料盘 */
.dougong-tray {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.tray-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 10px 12px;
  background: rgba(252, 250, 245, 0.78);
  border: 1px solid rgba(133, 119, 107, 0.32);
  border-radius: 2px;
  cursor: pointer;
  text-align: left;
  color: var(--color-ink);
  transition: all 0.2s ease;
}

.tray-card:hover:not(:disabled) {
  border-color: var(--color-primary);
  transform: translateY(-2px);
}

.tray-card.is-placed {
  background: rgba(47, 107, 79, 0.08);
  border-color: rgba(47, 107, 79, 0.36);
  opacity: 0.75;
  cursor: default;
}

.tray-card.is-wrong {
  border-color: #b53226;
  animation: cardShake 0.36s ease;
}

@keyframes cardShake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-6px);
  }
  75% {
    transform: translateX(6px);
  }
}

.tray-card-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.tray-card strong {
  font-size: 13px;
  letter-spacing: 0.8px;
}

.tray-card small {
  font-size: 11px;
  color: var(--color-ink-light);
}

.placed-tag {
  font-size: 10.5px;
  color: #24543d;
  font-weight: 600;
}

/* 营造原理注脚 */
.craft-note {
  padding-top: 16px;
  border-top: 1px solid rgba(133, 119, 107, 0.24);
}

.note-tag {
  display: inline-block;
  font-size: 11px;
  letter-spacing: 2px;
  color: var(--color-primary);
  margin-bottom: 6px;
}

.craft-note p {
  font-size: 13px;
  line-height: 1.75;
  color: var(--color-ink-light);
}

@media (max-width: 980px) {
  .workshop-body {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 580px) {
  .piece-grid {
    grid-template-columns: 1fr;
  }

  .dougong-tray {
    grid-template-columns: 1fr;
  }
}
</style>
