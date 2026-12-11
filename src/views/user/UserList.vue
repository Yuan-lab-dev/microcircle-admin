<template>
  <el-card shadow="never">
    <div class="card-title">用户管理</div>

    <el-form :inline="true">
      <el-form-item label="关键词">
        <el-input v-model="query.keyword" placeholder="按昵称搜索" clearable
                  style="width:200px" @keyup.enter="search" />
      </el-form-item>

            <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="success" @click="exportAll">导出 Excel</el-button>
      </el-form-item>

    </el-form>

    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="120" />
      <el-table-column prop="nickname" label="昵称" />
      <el-table-column prop="phone" label="手机号" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 0 ? 'success' : 'danger'">
            {{ row.status === 0 ? '正常' : '已删除' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="注册时间" width="170" />
      <el-table-column label="操作" width="130">
        <template #default="{ row }">
          <el-button link type="primary" @click="view(row)">查看</el-button>
          <el-button link type="danger" @click="del(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination style="margin-top:16px;justify-content:flex-end"
      v-model:current-page="query.page" v-model:page-size="query.size"
      :total="total" :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next" @change="load" />
  </el-card>

  <el-dialog v-model="visible" title="用户详情" width="460px">
    <el-descriptions v-if="current" :column="1" border>
      <el-descriptions-item label="ID">{{ current.id }}</el-descriptions-item>
      <el-descriptions-item label="昵称">{{ current.nickname }}</el-descriptions-item>
      <el-descriptions-item label="手机号">{{ current.phone }}</el-descriptions-item>
      <el-descriptions-item label="注册时间">{{ current.createTime }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ current.status === 0 ? '正常' : '已删除' }}</el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUsers, deleteUser } from '@/api/user'
import { exportExcel } from '@/utils/export'

const query = reactive({ keyword: '', page: 1, size: 10 })
const list = ref([])
const total = ref(0)
const loading = ref(false)

const visible = ref(false)
const current = ref(null)

async function load() {
  loading.value = true
  try {
    const d = await getUsers(query)
    list.value = d.records
    total.value = d.total
  } finally {
    loading.value = false
  }
}

function search() { query.page = 1; load() }
function reset()  { query.keyword = ''; query.page = 1; load() }
function view(row) { current.value = row; visible.value = true }

function del(row) {
  ElMessageBox.confirm(`确认删除用户「${row.nickname}」？`, '提 示', { type: 'warning' })
    .then(async () => {
      await deleteUser(row.id)
      ElMessage.success('已删除')
      load()
    })
    .catch(() => {})
}

async function exportAll() {
  const d = await getUsers({ ...query, page: 1, size: 9999 })
  if (!d.records.length) return ElMessage.warning('没有可导出的数据')

  exportExcel(d.records, [
    { label: 'ID', prop: 'id' },
    { label: '昵称', prop: 'nickname' },
    { label: '手机号', prop: 'phone' },
    { label: '状态', prop: 'status', format: v => v === 0 ? '正常' : '已删除' },
    { label: '注册时间', prop: 'createTime' }
  ], '用户列表')

  ElMessage.success(`已导出 ${d.records.length} 条`)
}

onMounted(load)
</script>

<style scoped>
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
</style>
