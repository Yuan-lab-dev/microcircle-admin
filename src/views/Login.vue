<template>
  <div class="login-wrap">
    <div class="login-card">
      <div class="login-title">微圈 MicroCircle 管理后台</div>
      <div class="login-sub">平台管理员登录</div>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" size="large" placeholder="请输入账号" />
        </el-form-item>
        <el-form-item label="姓名" prop="nickname">
          <el-input v-model="form.nickname" size="large" placeholder="请输入你的姓名（后台将以此显示）" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password size="large"
                    placeholder="请输入密码" @keyup.enter="handleLogin" />
        </el-form-item>
        <el-button type="primary" size="large" style="width:100%;margin-top:8px"
                   :loading="loading" @click="handleLogin">登 录</el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { setUser } from '@/utils/user'

const router = useRouter()
const route = useRoute()
const formRef = ref()
const loading = ref(false)

const form = ref({
  username: 'admin',
  nickname: localStorage.getItem('nickname') || '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return

  loading.value = true
  try {
    // 接后端时改成：const d = await loginApi(form.value)
    // setUser({ username: d.username, nickname: d.nickname, role: d.role })
    localStorage.setItem('token', 'mock-token')
    setUser({
      username: form.value.username,
      nickname: form.value.nickname.trim(),
      role: '平台管理员'
    })
    ElMessage.success('登录成功')
    router.replace(route.query.redirect || '/user')
  } finally {
    loading.value = false
  }
}
</script>
