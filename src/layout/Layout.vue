<template>
  <div class="layout">
    <aside class="aside">
      <div class="logo">微圈 MicroCircle</div>
      <div v-for="m in menus" :key="m.path" class="menu-item"
           :class="{ active: route.path === m.path }" @click="router.push(m.path)">
        {{ m.label }}
      </div>
    </aside>

    <div class="main">
      <header class="header">
        <div class="breadcrumb">首页 / {{ route.meta.title || '' }}</div>
        <div class="userinfo">
          {{ userState.nickname || '管理员' }}　|　<span class="link" @click="logout">退出登录</span>
        </div>
      </header>
      <div class="content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { userState, clearUser } from '@/utils/user'

const route = useRoute()
const router = useRouter()

const menus = [
  { label: '用户管理', path: '/user' },
  { label: '内容管理', path: '/post' },
  { label: '圈子管理', path: '/circle' },
  { label: '举报审核', path: '/report' },
  { label: '运营统计', path: '/stat' },
  { label: '个人中心', path: '/profile' }
]

function logout() {
  localStorage.removeItem('token')
  clearUser()
  router.replace('/login')
}
</script>
