<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const architecturalPillars = [
  {
    numeral: '壹',
    title: '礼序中轴',
    subtitle: 'GROUP & AXIS',
    text: '中国古建鲜少孤立造就单体巨构，而是以院落为单元、沿中轴层层展开，在步移景异间映照天地秩序与家国礼制。'
  },
  {
    numeral: '贰',
    title: '材分木构',
    subtitle: 'TIMBER FRAME',
    text: '以立柱横梁为独立承重骨骼，斗拱榫卯咬合为弹性关节——墙体仅作围护，“墙倒屋不塌”的智慧令木阁历震千年。'
  },
  {
    numeral: '叁',
    title: '举折飞檐',
    subtitle: 'CURVED EAVES',
    text: '遵循《营造法式》举折曲线构筑屋面，上陡下缓以速排雨水，檐角轻盈反翘，化沉重屋盖为“如鸟斯革，如翚斯飞”。'
  },
  {
    numeral: '肆',
    title: '天人合境',
    subtitle: 'HARMONY',
    text: '北国宫苑顺星象立中轴，江南园林借山水入花窗，雪域红宫依峭壁叠石墙——万物因地制宜，与山川气候同息共生。'
  }
]

function goToGuide() {
  router.push({ name: 'guide' })
}
</script>

<template>
  <section class="editorial-preface" aria-label="卷首寄语与中国古建筑四重气韵">
    <div class="preface-inner">
      <!-- 上半部：不对称双栏宣纸序言（左题记名言 + 右通识导读散文） -->
      <div class="preface-top">
        <div class="preface-lead">
          <div class="lead-badge-row">
            <span class="preface-seal" aria-hidden="true">序</span>
            <span class="lead-eyebrow">PREFACE · 卷首寄语</span>
          </div>

          <h2 class="lead-title">
            土木为骨，<br />山河为卷
          </h2>

          <blockquote class="master-quote">
            <p>
              “建筑是社会的缩影，民族的象征，是凝固的音乐，亦是镌刻在中华大地上的无字史诗。”
            </p>
            <footer>—— 梁思成 · 中国营造学社</footer>
          </blockquote>
        </div>

        <div class="preface-prose">
          <p class="prose-lead">
            在世界古老建筑文明中，西方多以巨石筑就永恒神庙，而中华先民却在数千年间始终钟情于<strong>温润、可塑、生生不息的木构体系</strong>。这并非因为缺乏石材，而是源于一种更深沉的东方营造哲学——不以坚硬对抗时间，而以榫卯之柔韧、材分之法度，与风雪地震、四季草木达成绵延千载的和解。
          </p>
          <p class="prose-body">
            从公元七世纪隋代李春横跨洨河的敞肩石拱，到辽代拔地六十余米、未用一颗铁钉的应县木塔；从紫禁城金碧辉煌的重檐庑殿，到苏州城粉墙黛瓦的一池清波与雪域高原红白交映的布达拉宫——每一座传世古建，都既是精妙绝伦的结构工程，也是古人仰观天文、俯察地理的精神栖居。
          </p>
          <div class="prose-footer">
            <span class="prose-meta">典藏收录 6 处跨朝代地标 · 涵盖宫殿、佛塔、桥梁、园林与名楼</span>
            <button type="button" class="prose-link" @click="goToGuide">
              阅读营造通识辞典
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 下半部：中国古建筑四重气韵（开放式四栏细线导读） -->
      <div class="pillars-block">
        <div class="pillars-caption">
          <span>FOUR PILLARS OF CHINESE ARCHITECTURE</span>
          <strong>读懂中国古建筑的四重气韵</strong>
        </div>

        <div class="pillars-grid">
          <article
            v-for="item in architecturalPillars"
            :key="item.numeral"
            class="pillar-col"
          >
            <div class="pillar-head">
              <span class="pillar-num">{{ item.numeral }}</span>
              <div>
                <h3>{{ item.title }}</h3>
                <small>{{ item.subtitle }}</small>
              </div>
            </div>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.editorial-preface {
  width: 100%;
  padding: 78px 0 28px;
}

.preface-inner {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 48px);
}

/* 上半部双栏序言 */
.preface-top {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.35fr);
  gap: clamp(28px, 5vw, 68px);
  align-items: start;
  padding-bottom: 52px;
  border-bottom: 1px solid rgba(133, 119, 107, 0.25);
}

.lead-badge-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.preface-seal {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--color-primary);
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 700;
  border-radius: 2px;
  transform: rotate(-5deg);
}

.lead-eyebrow {
  font-size: 12px;
  letter-spacing: 3px;
  color: var(--color-ink-light);
}

.lead-title {
  font-size: clamp(30px, 3.6vw, 42px);
  font-weight: 700;
  letter-spacing: 6px;
  line-height: 1.35;
  color: var(--color-ink);
  margin-bottom: 24px;
}

.master-quote {
  padding-left: 16px;
  border-left: 2px solid rgba(140, 45, 25, 0.55);
}

.master-quote p {
  font-size: 14.5px;
  line-height: 1.9;
  color: var(--color-ink-muted);
  margin-bottom: 8px;
}

.master-quote footer {
  font-size: 12.5px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
}

.preface-prose {
  padding-top: 8px;
}

.prose-lead,
.prose-body {
  font-size: 16px;
  line-height: 2.05;
  color: var(--color-ink-muted);
  text-align: justify;
  margin-bottom: 18px;
}

.prose-lead strong {
  color: var(--color-ink);
  font-weight: 600;
}

.prose-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px dashed rgba(133, 119, 107, 0.3);
}

.prose-meta {
  font-size: 13px;
  letter-spacing: 1px;
  color: var(--color-ink-light);
}

.prose-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--color-primary);
  padding: 2px 0;
  font-size: 13.5px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.prose-link:hover {
  opacity: 0.78;
  transform: translateX(2px);
}

/* 下半部四重气韵 */
.pillars-block {
  padding-top: 42px;
}

.pillars-caption {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
  margin-bottom: 28px;
}

.pillars-caption span {
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--color-ink-light);
}

.pillars-caption strong {
  font-size: 16px;
  letter-spacing: 3px;
  color: var(--color-ink);
}

.pillars-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;
}

.pillar-col {
  position: relative;
  padding-left: 18px;
  border-left: 1px solid rgba(133, 119, 107, 0.24);
}

.pillar-col:first-child {
  padding-left: 0;
  border-left: none;
}

.pillar-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.pillar-num {
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(140, 45, 25, 0.08);
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.pillar-head h3 {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--color-ink);
  line-height: 1.25;
}

.pillar-head small {
  display: block;
  font-size: 10px;
  letter-spacing: 1.8px;
  color: var(--color-ink-light);
  margin-top: 2px;
}

.pillar-col p {
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--color-ink-muted);
  text-align: justify;
}

@media (max-width: 980px) {
  .preface-top {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .pillars-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }

  .pillar-col:nth-child(odd) {
    padding-left: 0;
    border-left: none;
  }
}

@media (max-width: 580px) {
  .editorial-preface {
    padding: 54px 0 18px;
  }

  .pillars-grid {
    grid-template-columns: 1fr;
  }

  .pillar-col {
    padding-left: 0;
    border-left: none;
    padding-top: 16px;
    border-top: 1px solid rgba(133, 119, 107, 0.2);
  }

  .pillar-col:first-child {
    padding-top: 0;
    border-top: none;
  }
}
</style>
