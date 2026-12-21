<script setup>
import { onMounted } from 'vue'
import { useStamps } from '../../composables/useStamps'

const { collectedCount, totalCount, ensureLoaded, openPassport } = useStamps()

onMounted(() => {
  void ensureLoaded()
})
</script>

<template>
  <header class="site-header">
    <router-link to="/" class="brand">
      <span class="brand-seal">古</span>
      <span class="brand-name">华夏古建志</span>
    </router-link>

    <nav class="site-nav" aria-label="主导航">
      <router-link to="/" exact-active-class="active">典藏首页</router-link>
      <router-link to="/guide" active-class="active">营造常识</router-link>
      <router-link to="/about" active-class="active">关于本站</router-link>
      <button
        type="button"
        class="passport-nav-btn"
        title="查看华夏古建游学朱砂印谱"
        @click="openPassport"
      >
        <span class="nav-seal-dot">印</span>
        <span>印谱 {{ collectedCount }}/{{ totalCount }}</span>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 8%;
  background: rgba(246, 242, 234, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #dfd5c5;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--color-ink);
}

.brand-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--color-primary);
  color: var(--color-bg);
  border-radius: var(--radius-md);
  font-weight: 700;
  font-size: 16px;
}

.brand-name {
  font-size: 20px;
  letter-spacing: 3px;
  font-weight: 700;
}

.site-nav {
  display: flex;
  align-items: center;
  gap: 22px;
}

.site-nav a {
  text-decoration: none;
  color: var(--color-ink-muted);
  font-size: 15px;
  letter-spacing: 1px;
  padding-bottom: 2px;
  border-bottom: 2px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}

.site-nav a:hover,
.site-nav a.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.passport-nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px 5px 7px;
  background: rgba(140, 45, 25, 0.08);
  border: 1px solid rgba(140, 45, 25, 0.36);
  border-radius: 999px;
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.passport-nav-btn:hover {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #f8f4ec;
}

.nav-seal-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 3px;
  background: var(--color-primary);
  color: #f8f4ec;
  font-size: 11px;
  line-height: 1;
}

.passport-nav-btn:hover .nav-seal-dot {
  background: #f6e1ae;
  color: #7c2012;
}

@media (max-width: 640px) {
  .site-header {
    padding: 12px 16px;
  }

  .brand-name {
    font-size: 17px;
  }

  .site-nav {
    gap: 12px;
  }

  .site-nav a {
    font-size: 13px;
  }

  .passport-nav-btn {
    padding: 4px 10px 4px 6px;
    font-size: 12px;
  }
}
</style>
