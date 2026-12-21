/**
 * 极简 Web Audio 木作音效合成器（无需任何外部音频文件）
 * 模拟清脆温润的红松/楠木敲击声、木槌落销声与通关钟磬声
 */

let audioCtx = null

function getContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone({ freqStart, freqEnd, duration, gainPeak, type = 'triangle', delay = 0 }) {
  try {
    const ctx = getContext()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freqStart, now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    // 浏览器静默限制时安全忽略
  }
}

export function playWoodSound(kind = 'tap', enabled = true) {
  if (!enabled) return

  if (kind === 'rotate') {
    playTone({ freqStart: 360, freqEnd: 260, duration: 0.06, gainPeak: 0.08 })
    return
  }

  if (kind === 'bump') {
    playTone({ freqStart: 150, freqEnd: 82, duration: 0.14, gainPeak: 0.14, type: 'sine' })
    return
  }

  if (kind === 'mallet') {
    // 沉实木槌敲楔声
    playTone({ freqStart: 220, freqEnd: 95, duration: 0.11, gainPeak: 0.18 })
    playTone({ freqStart: 540, freqEnd: 310, duration: 0.05, gainPeak: 0.06, delay: 0.005 })
    return
  }

  if (kind === 'fit') {
    // 榫卯契合清脆双响
    playTone({ freqStart: 320, freqEnd: 180, duration: 0.09, gainPeak: 0.14 })
    playTone({ freqStart: 520, freqEnd: 420, duration: 0.11, gainPeak: 0.1, delay: 0.07 })
    return
  }

  if (kind === 'quake') {
    playTone({ freqStart: 92, freqEnd: 54, duration: 0.35, gainPeak: 0.12, type: 'sine' })
    return
  }

  if (kind === 'win') {
    // 古典五声音阶（宫-商-角-徵）轻鸣
    playTone({ freqStart: 523.25, freqEnd: 523.25, duration: 0.22, gainPeak: 0.09, type: 'sine', delay: 0 })
    playTone({ freqStart: 587.33, freqEnd: 587.33, duration: 0.22, gainPeak: 0.09, type: 'sine', delay: 0.09 })
    playTone({ freqStart: 659.25, freqEnd: 659.25, duration: 0.24, gainPeak: 0.09, type: 'sine', delay: 0.18 })
    playTone({ freqStart: 783.99, freqEnd: 783.99, duration: 0.38, gainPeak: 0.11, type: 'sine', delay: 0.27 })
    return
  }

  playTone({ freqStart: 420, freqEnd: 240, duration: 0.07, gainPeak: 0.09 })
}
