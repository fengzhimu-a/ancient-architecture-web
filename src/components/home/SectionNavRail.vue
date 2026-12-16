<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  sections: {
    type: Array,
    required: true
    // 每项结构：{ id: string, label: string, index: string }
  }
})

const activeId = ref(props.sections[0]?.id || '')
const showBackTop = ref(false)

let observer = null

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  activeId.value = id
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleScroll() {
  showBackTop.value = window.scrollY > 360

  // 滚到接近页面最底部时，确保最后一个章节被激活
  const nearBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80
  if (nearBottom && props.sections.length) {
    activeId.value = props.sections[props.sections.length - 1].id
  } else if (window.scrollY < 140 && props.sections.length) {
    activeId.value = props.sections[0].id
  }
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible[0]?.target?.id) {
        activeId.value = visible[0].target.id
      }
    },
    {
      rootMargin: '-25% 0px -45% 0px',
      threshold: [0.1, 0.3, 0.6]
    }
  )

  for (const item of props.sections) {
    const el = document.getElementById(item.id)
    if (el) observer.observe(el)
  }

  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <nav class="section-nav-rail" aria-label="主页章节导览">
    <span class="rail-header">章目</span>

    <ul class="rail-list">
      <li v-for="item in sections" :key="item.id">
        <button
          type="button"
          :class="['rail-item', { active: activeId === item.id }]"
          :aria-current="activeId === item.id ? 'true' : undefined"
          @click="scrollToSection(item.id)"
        >
          <span class="rail-dot" />
          <span class="rail-text">{{ item.label }}</span>
        </button>
      </li>
    </ul>

    <button
      v-if="showBackTop"
      type="button"
      class="back-top-btn"
      title="回到页面顶部"
      @click="scrollToTop"
    >
      ↑ 回顶
    </button>
  </nav>
</template>

<style scoped>
.section-nav-rail {
  position: fixed;
  right: clamp(16px, 2vw, 34px);
  top: 50%;
  transform: translateY(-50%);
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 14px 10px;
  background: rgba(252, 250, 245, 0.88);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(199, 180, 155, 0.72);
  border-radius: 4px;
  box-shadow: 0 10px 26px rgba(44, 38, 35, 0.08);
}

.rail-header {
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--color-primary);
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
  width: 100%;
  text-align: center;
}

.rail-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
}

.rail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 2px;
  color: var(--color-ink-muted);
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.rail-item:hover {
  color: var(--color-primary);
  background: rgba(140, 45, 25, 0.06);
}

.rail-item.active {
  color: var(--color-primary);
  font-weight: 700;
  border-color: rgba(140, 45, 25, 0.28);
  background: rgba(140, 45, 25, 0.08);
}

.rail-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background: transparent;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.rail-item:hover .rail-dot,
.rail-item.active .rail-dot {
  background: var(--color-primary);
  border-color: var(--color-primary);
  transform: scale(1.25);
}

.back-top-btn {
  margin-top: 4px;
  padding: 6px 8px 2px;
  width: 100%;
  border: none;
  border-top: 1px dashed var(--color-border);
  background: transparent;
  color: var(--color-ink-light);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s;
}

.back-top-btn:hover {
  color: var(--color-primary);
}

/* 中小屏幕自动隐藏，避免遮挡正文 */
@media (max-width: 1220px) {
  .section-nav-rail {
    display: none;
  }
}
</style>
