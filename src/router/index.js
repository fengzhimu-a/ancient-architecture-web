import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import BuildingDetailView from '../views/BuildingDetailView.vue'
import ArchitectureGuideView from '../views/ArchitectureGuideView.vue'
import AboutView from '../views/AboutView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: '华夏古建志 · 典藏首页' }
  },
  {
    path: '/building/:id',
    name: 'building-detail',
    component: BuildingDetailView,
    meta: { title: '建筑详览 · 华夏古建志' }
  },
  {
    path: '/guide',
    name: 'guide',
    component: ArchitectureGuideView,
    meta: { title: '营造常识 · 华夏古建志' }
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
    meta: { title: '关于本站 · 华夏古建志' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title
  }
})

export default router
