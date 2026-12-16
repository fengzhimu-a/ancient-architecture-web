<script setup>
defineProps({
  categories: {
    type: Array,
    required: true
  },
  activeCategory: {
    type: String,
    required: true
  },
  keyword: {
    type: String,
    default: ''
  },
  onlyFavorites: {
    type: Boolean,
    default: false
  },
  favoriteCount: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits([
  'update:activeCategory',
  'update:keyword',
  'update:onlyFavorites'
])
</script>

<template>
  <section class="toolbar">
    <div class="filter-bar">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        :class="['filter-btn', { active: activeCategory === cat }]"
        @click="emit('update:activeCategory', cat)"
      >
        {{ cat }}
      </button>

      <button
        type="button"
        :class="['filter-btn favorite-toggle', { active: onlyFavorites }]"
        @click="emit('update:onlyFavorites', !onlyFavorites)"
      >
        ★ 我的收藏 ({{ favoriteCount }})
      </button>
    </div>

    <div class="search-box">
      <input
        :value="keyword"
        type="text"
        placeholder="搜索建筑名、朝代或地点…"
        aria-label="搜索古建筑"
        @input="emit('update:keyword', $event.target.value)"
      />
    </div>
  </section>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 34px;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid var(--color-border-strong);
  background: transparent;
  color: var(--color-ink-muted);
  font-size: 14px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: all 0.2s ease;
}

.filter-btn:hover,
.filter-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-bg);
}

.search-box input {
  width: 240px;
  padding: 8px 14px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-ink);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-box input:focus {
  border-color: var(--color-primary);
}

@media (max-width: 560px) {
  .search-box,
  .search-box input {
    width: 100%;
  }
}
</style>
