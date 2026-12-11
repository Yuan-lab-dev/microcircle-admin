import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/login', component: () => import('@/views/Login.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('@/layout/Layout.vue'),
    redirect: '/user',
    children: [
      { path: 'user',    component: () => import('@/views/user/UserList.vue'),        meta: { title: '用户管理' } },
      { path: 'post',    component: () => import('@/views/post/PostList.vue'),        meta: { title: '内容管理' } },
      { path: 'circle',  component: () => import('@/views/circle/CircleList.vue'),    meta: { title: '圈子管理' } },
      { path: 'report',  component: () => import('@/views/report/ReportList.vue'),    meta: { title: '举报审核' } },
      { path: 'stat',    component: () => import('@/views/stat/Statistics.vue'),      meta: { title: '运营统计' } },
      { path: 'profile', component: () => import('@/views/profile/Profile.vue'),      meta: { title: '个人中心' } }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(to => {
  const token = localStorage.getItem('token')
  if (to.meta.public) return true
  if (!token) return { path: '/login', query: { redirect: to.fullPath } }
})

export default router
