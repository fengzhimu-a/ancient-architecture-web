<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const classicalTexts = [
  {
    id: 'shijing',
    era: '先秦 · 诗经',
    seal: '雅',
    source: '《诗经 · 小雅 · 斯干》',
    excerpt: '如跂斯翼，如矢斯棘，如鸟斯革，如翚斯飞。',
    commentary:
      '早在三千年前，中华先民便以雄鸡展翅、飞鸟振翼来礼赞宫室大屋顶的轻盈反翘。这种将磅礴木构举重若轻的审美追求，一路绵延至紫禁城太和殿的十兽重檐与洞庭湖畔岳阳楼的凌云飞角。',
    buildingId: 'taihedian',
    buildingName: '太和殿'
  },
  {
    id: 'anjibidge',
    era: '盛唐 · 碑铭',
    seal: '铭',
    source: '唐 · 张嘉贞《安济桥铭》',
    excerpt: '制造奇特，人不知其所以为。',
    commentary:
      '唐代中书令伫立洨河之畔，仰望百年前隋代匠师李春筑成的赵州桥，由衷惊叹其单孔敞肩坦弧石拱的力学奇迹。历经一千四百载洪水车马，这座石拱鼻祖依然气定神闲。',
    buildingId: 'zhaozhouqiao',
    buildingName: '赵州桥'
  },
  {
    id: 'liang',
    era: '民国 · 测绘手记',
    seal: '记',
    source: '梁思成 · 1933 年应县实测手记',
    excerpt: '不见此塔，不知木构的可能性到了什么程度！',
    commentary:
      '中国营造学社先驱们不辞风霜深入晋北，手绘攀测拔地六十七米的辽代佛宫寺释迦塔，首次向世界揭示 54 种斗拱与“明五暗四”抗震套筒的惊世造诣，也为后人留下了珍贵的古建保护火种。',
    buildingId: 'yingxian-muta',
    buildingName: '应县木塔'
  }
]

function goToBuilding(id) {
  router.push({ name: 'building-detail', params: { id } })
}
</script>

<template>
  <section class="literary-band" aria-label="典籍与诗文里的古建筑回响">
    <div class="band-inner">
      <header class="band-header">
        <div class="header-left">
          <span class="band-eyebrow">LITERARY ECHOES · 典籍与诗文</span>
          <h2>藏在诗文与手记里的古建回响</h2>
        </div>
        <p class="band-lead">
          古建筑不仅屹立于山川大地，也活在千年的诗赋碑铭与营造学社的测绘手稿之中。
        </p>
      </header>

      <div class="quotes-grid">
        <article
          v-for="item in classicalTexts"
          :key="item.id"
          class="quote-column"
        >
          <div class="col-top">
            <span class="col-era">{{ item.era }}</span>
            <span class="col-seal" aria-hidden="true">{{ item.seal }}</span>
          </div>

          <blockquote class="col-excerpt">
            “{{ item.excerpt }}”
          </blockquote>

          <div class="col-source">{{ item.source }}</div>

          <p class="col-commentary">{{ item.commentary }}</p>

          <button
            type="button"
            class="col-link"
            @click="goToBuilding(item.buildingId)"
          >
            寻迹实景 · {{ item.buildingName }}
            <span aria-hidden="true">↗</span>
          </button>
        </article>
      </div>

      <p class="band-epigraph">
        一砖一瓦皆典籍，一步一景尽河山 —— 向下继续展开你的九州寻迹印谱
      </p>
    </div>
  </section>
</template>

<style scoped>
.literary-band {
  width: 100%;
  padding: 24px 0 84px;
}

.band-inner {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 48px);
}

.band-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 36px;
  padding-top: 44px;
  padding-bottom: 30px;
  border-top: 1px solid rgba(133, 119, 107, 0.28);
  margin-bottom: 34px;
}

.band-eyebrow {
  display: block;
  font-size: 11.5px;
  letter-spacing: 3px;
  color: var(--color-primary);
  margin-bottom: 8px;
}

.band-header h2 {
  font-size: clamp(22px, 2.5vw, 28px);
  font-weight: 700;
  letter-spacing: 4px;
  color: var(--color-ink);
}

.band-lead {
  max-width: 420px;
  font-size: 14px;
  line-height: 1.85;
  color: var(--color-ink-light);
}

.quotes-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(24px, 3.6vw, 44px);
}

.quote-column {
  display: flex;
  flex-direction: column;
  padding-left: 24px;
  border-left: 1px solid rgba(133, 119, 107, 0.24);
}

.quote-column:first-child {
  padding-left: 0;
  border-left: none;
}

.col-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
}

.col-era {
  font-size: 12px;
  letter-spacing: 2px;
  color: var(--color-ink-light);
}

.col-seal {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(140, 45, 25, 0.55);
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 700;
  border-radius: 2px;
}

.col-excerpt {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.7;
  letter-spacing: 1.5px;
  color: var(--color-ink);
  margin-bottom: 10px;
}

.col-source {
  font-size: 12.5px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
  margin-bottom: 16px;
}

.col-commentary {
  flex: 1;
  font-size: 14px;
  line-height: 1.9;
  color: var(--color-ink-muted);
  text-align: justify;
  margin-bottom: 20px;
}

.col-link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  border-bottom: 1px solid rgba(140, 45, 25, 0.45);
  padding: 2px 0;
  font-size: 13px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.col-link:hover {
  border-color: var(--color-primary);
  transform: translateX(3px);
}

.band-epigraph {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px dashed rgba(133, 119, 107, 0.3);
  text-align: center;
  font-size: 13.5px;
  letter-spacing: 3px;
  color: var(--color-ink-light);
}

@media (max-width: 920px) {
  .quotes-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .quote-column {
    padding-left: 0;
    border-left: none;
    padding-top: 24px;
    border-top: 1px solid rgba(133, 119, 107, 0.22);
  }

  .quote-column:first-child {
    padding-top: 0;
    border-top: none;
  }
}
</style>
