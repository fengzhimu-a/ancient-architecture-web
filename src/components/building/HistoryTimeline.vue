<script setup>
defineProps({
  items: {
    type: Array,
    required: true
  }
})
</script>

<template>
  <ul class="timeline">
    <li v-for="node in items" :key="node.year">
      <span class="timeline-year">{{ node.year }}</span>
      <p class="timeline-event">{{ node.event }}</p>
    </li>
  </ul>
</template>

<style scoped>
.timeline {
  list-style: none;
  border-left: 2px solid var(--color-border-strong);
  padding-left: 24px;
}

.timeline li {
  position: relative;
  margin-bottom: 22px;
}

.timeline li::before {
  content: '';
  position: absolute;
  left: -31px;
  top: 7px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-primary);
  border: 2px solid var(--color-bg);
}

.timeline-year {
  display: inline-block;
  font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 4px;
}

.timeline-event {
  color: #3e3631;
  font-size: 15px;
}
</style>
