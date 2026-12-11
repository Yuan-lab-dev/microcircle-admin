<template>
  <el-card shadow="never">
    <div class="card-title">个人中心</div>

    <el-tabs v-model="tab">
      <!-- 我的信息 -->
      <el-tab-pane label="我的信息" name="info">
        <div class="info-head">
          <el-avatar :size="64"> {{ (userState.nickname || '管')[0] }} </el-avatar>
          <div class="info-name">
            <div class="name-row">
              <span class="name">{{ userState.nickname || '未填写姓名' }}</span>
              <el-button link type="primary" @click="editName">修改姓名</el-button>
            </div>
            <el-tag type="warning" size="small">{{ userState.role }}</el-tag>
          </div>
        </div>

        <el-descriptions :column="2" border style="margin-top:20px">
          <el-descriptions-item label="账号">{{ userState.username }}</el-descriptions-item>
          <el-descriptions-item label="所属组织">{{ profile.org }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ profile.phone }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ profile.email }}</el-descriptions-item>
          <el-descriptions-item label="上次登录">{{ profile.lastLogin }}</el-descriptions-item>
          <el-descriptions-item label="累计登录">{{ profile.loginCount }} 次</el-descriptions-item>
          <el-descriptions-item label="权限范围" :span="2">
            <el-tag size="small">{{ profile.scope }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-tab-pane>

      <!-- 操作记录 -->
      <el-tab-pane label="操作记录" name="logs">
        <el-form :inline="true">
          <el-form-item label="操作类型">
            <el-select v-model="query.type" placeholder="全部" clearable style="width:150px">
              <el-option v-for="t in logTypes" :key="t" :label="t" :value="t" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchLogs">查询</el-button>
            <el-button @click="resetLogs">重置</el-button>
          </el-form-item>
        </el-form>

        <el-table :data="logs" v-loading="logLoading" border stripe>
          <el-table-column prop="createTime" label="时间" width="180" />
          <el-table-column label="操作类型" width="130">
            <template #default="{ row }">
              <el-tag size="small"
                :type="row.type.includes('删除') || row.type.includes('解散') ? 'danger' : 'info'">
                {{ row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="target" label="操作对象" />
          <el-table-column prop="result" label="结果" width="130" />
        </el-table>

        <el-pagination style="margin-top:16px;justify-content:flex-end"
          v-model:current-page="query.page" v-model:page-size="query.size"
          :total="logTotal" :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next" @change="loadLogs" />
      </el-tab-pane>

      <!-- 管理关系 -->
      <el-tab-pane label="管理关系" name="tree">
        <el-alert type="info" :closable="false" style="margin-bottom:16px">
          平台管理员管理全局；圈主管理所属圈子的成员与内容；普通用户仅管理本人内容。
        </el-alert>

        <el-tree :data="tree" default-expand-all :props="{ label: 'name', children: 'children' }">
          <template #default="{ data }">
            <span class="tree-node">
              {{ data.name }}
              <el-tag size="small"
                :type="data.role === '平台管理员' ? 'warning' : data.role === '圈主' ? 'success' : 'info'">
                {{ data.role }}
              </el-tag>
            </span>
          </template>
        </el-tree>
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProfile, updateProfile, getOperationLogs, getManageTree } from '@/api/profile'
import { userState, setNickname } from '@/utils/user'

const tab = ref('info')
const profile = ref({})
const tree = ref([])

const logTypes = ['登录', '删除用户', '删除内容', '解散圈子', '修改公告', '处理举报']
const query = reactive({ type: '', page: 1, size: 10 })
const logs = ref([])
const logTotal = ref(0)
const logLoading = ref(false)

async function loadLogs() {
  logLoading.value = true
  try {
    const d = await getOperationLogs(query)
    logs.value = d.records
    logTotal.value = d.total
  } finally {
    logLoading.value = false
  }
}
function searchLogs() { query.page = 1; loadLogs() }
function resetLogs() { query.type = ''; query.page = 1; loadLogs() }

function editName() {
  ElMessageBox.prompt('请输入新的姓名', '修改姓名', {
    confirmButtonText: '保存',
    cancelButtonText: '取消',
    inputValue: userState.nickname,
    inputValidator: v => (v && v.trim() ? true : '姓名不能为空')
  }).then(async ({ value }) => {
    const name = value.trim()
    await updateProfile({ nickname: name })
    setNickname(name)          // 顶栏和个人中心同时更新
    ElMessage.success('姓名已更新')
  }).catch(() => {})
}

onMounted(async () => {
  profile.value = await getProfile()
  tree.value = await getManageTree()
  loadLogs()
})
</script>

<style scoped>
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
.info-head { display: flex; align-items: center; gap: 16px; }
.info-name .name-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.info-name .name { font-size: 18px; font-weight: 600; color: #303133; }
.tree-node { display: flex; align-items: center; gap: 8px; }
</style>
