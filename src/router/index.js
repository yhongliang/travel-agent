import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
    meta: { title: '旅行规划助手' }
  },
  {
    path: '/plans',
    name: 'plans',
    component: () => import('@/pages/PlansPage.vue'),
    meta: { title: '旅行方案' }
  },
  {
    path: '/detail/:planIndex',
    name: 'detail',
    component: () => import('@/pages/DetailPage.vue'),
    meta: { title: '详细攻略' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.afterEach((to) => {
  document.title = to.meta.title || '旅行规划助手'
})

export default router
