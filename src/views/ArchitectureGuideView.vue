<script setup>
import { ref, computed } from 'vue'
import { architectureTerms } from '../data/guideData'

const selectedCategory = ref('全部')
const categories = ['全部', '木构节点', '连接工艺', '屋顶形制', '桥梁结构', '园林手法', '室内装饰']

const visibleTerms = computed(() => {
  if (selectedCategory.value === '全部') return architectureTerms
  return architectureTerms.filter((item) => item.category === selectedCategory.value)
})
</script>

<template>
  <div class="page-container">
    <section class="page-header">
      <p class="eyebrow">通 识 科 普 专 栏</p>
      <h1>中国古建筑营造常识</h1>
      <p class="lead">
        了解斗拱、榫卯、屋顶形制与园林造景等核心词汇，帮助你更快读懂每一座古建筑背后的智慧。
      </p>
    </section>

    <div class="category-tabs">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        :class="['tab-btn', { active: selectedCategory === cat }]"
        @click="selectedCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <section class="term-grid">
      <article v-for="item in visibleTerms" :key="item.id" class="term-card">
        <span class="term-cat">{{ item.category }}</span>
        <h2>{{ item.term }}</h2>
        <p class="term-brief">{{ item.brief }}</p>
        <p class="term-example">{{ item.example }}</p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.page-header {
  text-align: center;
  padding: 20px 16px 36px;
}

.eyebrow {
  color: var(--color-primary);
  font-size: 13px;
  letter-spacing: 5px;
  margin-bottom: 10px;
}

.page-header h1 {
  font-size: 34px;
  letter-spacing: 4px;
  margin-bottom: 12px;
}

.lead {
  max-width: 600px;
  margin: 0 auto;
  color: var(--color-ink-muted);
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-bottom: 32px;
}

.tab-btn {
  padding: 7px 16px;
  border: 1px solid var(--color-border-strong);
  background: transparent;
  color: var(--color-ink-muted);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.tab-btn:hover,
.tab-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-bg);
}

.term-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.term-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.term-cat {
  align-self: flex-start;
  font-size: 12px;
  color: var(--color-primary);
  border: 1px solid var(--color-border-strong);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.term-card h2 {
  font-size: 22px;
  letter-spacing: 2px;
}

.term-brief {
  font-size: 14px;
  color: #3e3631;
  flex: 1;
}

.term-example {
  font-size: 13px;
  color: var(--color-ink-light);
  padding-top: 10px;
  border-top: 1px dashed var(--color-border);
}
</style>
