<script setup>
defineProps({
  specs: {
    type: Array,
    required: true
  }
})
</script>

<template>
  <section class="specs-grid">
    <div v-for="spec in specs" :key="spec.label" class="spec-item">
      <span class="spec-label">{{ spec.label }}</span>
      <strong class="spec-value">{{ spec.value }}</strong>
    </div>
  </section>
</template>

<style scoped>
.specs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 24px;
  border-radius: var(--radius-md);
  box-shadow: 0 8px 24px rgba(44, 38, 35, 0.06);
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-label {
  font-size: 12px;
  color: var(--color-primary);
  letter-spacing: 1px;
}

.spec-value {
  font-size: 16px;
  color: var(--color-ink);
}
</style>
