<template>
  <el-card shadow="never">
    <div class="card-title">圈子管理</div>

    <el-form :inline="true">
      <el-form-item label="圈子名称">
        <el-input v-model="query.keyword" placeholder="按名称搜索" clearable
                  style="width:180px" @keyup.enter="load" />
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="query.type" placeholder="全部" clearable style="width:120px">
          <el-option label="公开圈" value="公开" />
          <el-option label="私密圈" value="私密" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="load">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="圈子名称" />
      <el-table-column prop="org" label="所属组织" width="140" />
      <el-table-column prop="memberCount" label="成员数" width="90" />
      <el-table-column label="类型" width="90">
        <template #default="{ row }">
          <el-tag :type="row.type === '公开' ? 'success' : 'info'">{{ row.type }}圈</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="130" />
      <el-table-column label="操作" width="170">
        <template #default="{ row }">
          <el-button link type="primary" @click="openMembers(row)">成员</el-button>
          <el-button link type="primary" @click="editNotice(row)">公告</el-button>
          <el-button link type="danger" @click="del(row)">解散</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

 <el-dialog v-model="visible" :title="`「${currentCircle?.name || ''}」成员管理`" width="600px">

    <el-table :data="members" border size="small">
      <el-table-column prop="nickname" label="昵称" />
      <el-table-column label="圈内角色" width="110">
        <template #default="{ row }">
          <el-tag :type="row.role === '圈主' ? 'warning' : ''">{{ row.role }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="首页订阅" width="110">
        <template #default="{ row }">
          <el-tag :type="row.subscribed ? 'success' : 'info'">{{ row.subscribed ? '已订阅' : '未订阅' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="joinTime" label="加入时间" width="130" />
    </el-table>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCircles, getCircleMembers, updateCircleNotice, deleteCircle } from '@/api/circle'

const query = reactive({ keyword: '', type: '' })
const list = ref([])
const loading = ref(false)

const visible = ref(false)
const currentCircle = ref(null)
const members = ref([])

async function load() {
  loading.value = true
  try {
    const d = await getCircles(query)
    list.value = d.records
  } finally {
    loading.value = false
  }
}

function reset() {
  query.keyword = ''
  query.type = ''
  load()
}

async function openMembers(row) {
  currentCircle.value = row
  members.value = await getCircleMembers(row.id)
  visible.value = true
}

function editNotice(row) {
  ElMessageBox.prompt('请输入新的圈子公告', `「${row.name}」公告`, {
    confirmButtonText: '保存',
    cancelButtonText: '取消',
    inputValue: '欢迎加入本圈子，请遵守社区规范。'
  }).then(async ({ value }) => {
    await updateCircleNotice(row.id, value)
    ElMessage.success('公告已更新')
  }).catch(() => {})
}

function del(row) {
  ElMessageBox.confirm(
    `确认解散「${row.name}」？该圈子 ${row.memberCount} 名成员将全部移出，圈内内容一并下架。`,
    '危险操作',
    { type: 'error', confirmButtonText: '确认解散', cancelButtonText: '取消' }
  ).then(async () => {
    await deleteCircle(row.id)
    ElMessage.success('已解散')
    load()
  }).catch(() => {})
}

onMounted(load)
</script>

<style scoped>
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
</style>
