<script setup>
defineProps({
  building: {
    type: Object,
    required: true
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['select', 'toggle-favorite'])
</script>

<template>
  <article class="building-card" @click="emit('select', building.id)">
    <div
      class="card-cover"
      :style="
        building.cover
          ? { backgroundImage: `url(${building.cover})` }
          : { background: `linear-gradient(135deg, ${building.accentColor}, #2c2623)` }
      "
    >
      <span class="card-category">{{ building.category }}</span>

      <button
        type="button"
        :class="['fav-btn', { active: isFavorite }]"
        :aria-label="isFavorite ? '取消收藏' : '收藏该建筑'"
        @click.stop="emit('toggle-favorite', building.id)"
      >
        {{ isFavorite ? '★ 已收藏' : '☆ 收藏' }}
      </button>

      <span v-if="!building.cover" class="cover-watermark">{{ building.name }}</span>
    </div>

    <div class="card-body">
      <p class="card-dynasty">{{ building.dynasty }} · {{ building.location }}</p>
      <h2 class="card-title">{{ building.name }}</h2>
      <p class="card-summary">{{ building.summary }}</p>
      <div class="card-footer">
        <span class="card-structure">{{ building.structure }}</span>
        <span class="read-more">进入介绍页 →</span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.building-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.building-card:hover {
  transform: translateY(-6px);
  border-color: #c7b49b;
  box-shadow: var(--shadow-card);
}

.card-cover {
  position: relative;
  height: 210px;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-watermark {
  color: rgba(246, 242, 234, 0.26);
  font-size: 42px;
  letter-spacing: 12px;
  user-select: none;
}

.card-category {
  position: absolute;
  top: 14px;
  left: 14px;
  background: rgba(246, 242, 234, 0.92);
  color: var(--color-ink);
  font-size: 12px;
  padding: 3px 10px;
  border-radius: var(--radius-sm);
  letter-spacing: 1px;
}

.fav-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  padding: 3px 10px;
  font-size: 12px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(246, 242, 234, 0.55);
  background: rgba(44, 38, 35, 0.45);
  color: var(--color-bg);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.fav-btn:hover {
  background: rgba(44, 38, 35, 0.72);
}

.fav-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.card-body {
  padding: 22px 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-dynasty {
  font-size: 12px;
  color: var(--color-primary);
  margin-bottom: 6px;
}

.card-title {
  font-size: 24px;
  letter-spacing: 2px;
  margin-bottom: 10px;
}

.card-summary {
  font-size: 14px;
  color: var(--color-ink-muted);
  flex: 1;
  margin-bottom: 18px;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px dashed #e2d8c7;
}

.card-structure {
  font-size: 12px;
  color: var(--color-ink-light);
}

.read-more {
  font-size: 14px;
  color: var(--color-primary);
  font-weight: 600;
}
</style>
