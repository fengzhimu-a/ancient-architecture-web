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
  padding: 16px 8%;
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
  gap: 24px;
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

@media (max-width: 600px) {
  .site-header {
    padding: 14px 16px;
  }

  .brand-name {
    font-size: 17px;
  }

  .site-nav {
    gap: 14px;
  }

  .site-nav a {
    font-size: 14px;
  }
}
</style>
