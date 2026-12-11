<template>
  <el-card shadow="never">
    <div class="card-title">
      举报审核
      <el-tag type="warning" style="margin-left:8px">待处理 {{ pendingCount }}</el-tag>
    </div>

    <el-form :inline="true">
      <el-form-item label="处理状态">
        <el-select v-model="query.status" placeholder="全部" clearable style="width:150px">
          <el-option label="待处理" :value="0" />
          <el-option label="已删除内容" :value="1" />
          <el-option label="已忽略" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="list" v-loading="loading" border stripe>
      <template #empty>
        <el-empty description="暂无举报记录" :image-size="90" />
      </template>

      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="reporter" label="举报人" width="110" />
      <el-table-column prop="targetTitle" label="被举报内容" show-overflow-tooltip />
      <el-table-column prop="reason" label="举报理由" width="130" />
      <el-table-column prop="createTime" label="举报时间" width="160" />
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="row.status === 0 ? 'warning' : row.status === 1 ? 'danger' : 'info'">
            {{ ['待处理', '已删除内容', '已忽略'][row.status] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="处理人" width="110">
        <template #default="{ row }">
          <span>{{ row.handler || '—' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button link type="primary" @click="view(row)">查看</el-button>
          <el-button link type="danger" :disabled="row.status !== 0"
                     @click="handle(row, 'delete')">删除内容</el-button>
          <el-button link :disabled="row.status !== 0" @click="handle(row, 'ignore')">忽略</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination style="margin-top:16px;justify-content:flex-end"
      v-model:current-page="query.page" v-model:page-size="query.size"
      :total="total" :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next" @change="load" />
  </el-card>

  <!-- 举报详情 + 处理记录 -->
  <el-dialog v-model="visible" title="举报详情" width="600px">
    <template v-if="current">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="举报人">{{ current.reporter }}</el-descriptions-item>
        <el-descriptions-item label="举报时间">{{ current.createTime }}</el-descriptions-item>
        <el-descriptions-item label="被举报内容" :span="2">{{ current.targetTitle }}</el-descriptions-item>
        <el-descriptions-item label="举报理由" :span="2">{{ current.reason }}</el-descriptions-item>
      </el-descriptions>

      <p class="post-content">{{ current.content }}</p>
      <div class="media-box">［被举报内容原文 / 图片占位］</div>

      <!-- 处理记录 -->
      <div class="record-title">处理记录</div>
      <el-descriptions v-if="current.status !== 0" :column="2" border>
        <el-descriptions-item label="处理结果">
          <el-tag :type="current.status === 1 ? 'danger' : 'info'">
            {{ current.status === 1 ? '已删除内容' : '已忽略' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ current.handler }}</el-descriptions-item>
        <el-descriptions-item label="处理时间" :span="2">{{ current.handleTime }}</el-descriptions-item>
        <el-descriptions-item label="处理备注" :span="2">
          {{ current.handleRemark || '（无）' }}
        </el-descriptions-item>
      </el-descriptions>
      <el-empty v-else description="该举报尚未处理" :image-size="70" />
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getReports, handleReport } from '@/api/report'
import { userState } from '@/utils/user'

const query = reactive({ status: '', page: 1, size: 10 })
const list = ref([])
const total = ref(0)
const loading = ref(false)

const visible = ref(false)
const current = ref(null)

const pendingCount = computed(() => list.value.filter(r => r.status === 0).length)

async function load() {
  loading.value = true
  try {
    const d = await getReports(query)
    list.value = d.records
    total.value = d.total
  } catch (e) {
    list.value = []
    total.value = 0
    ElMessage.error('加载失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

function search() { query.page = 1; load() }
function reset()  { query.status = ''; query.page = 1; load() }
function view(row) { current.value = row; visible.value = true }

function handle(row, action) {
  const isDelete = action === 'delete'
  ElMessageBox.prompt(
    isDelete
      ? `确认删除「${row.targetTitle}」？请填写处理备注（可留空）`
      : '确认忽略该举报？请填写处理备注（可留空）',
    isDelete ? '删除内容' : '忽略举报',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      inputPlaceholder: isDelete ? '例如：内容含广告信息，已删除' : '例如：核实为误报',
      inputValidator: () => true
    }
  ).then(async ({ value }) => {
    await handleReport(row.id, action, {
      handler: userState.nickname || '管理员',
      remark: value
    })
    ElMessage.success(isDelete ? '内容已删除，处理记录已保存' : '已忽略，处理记录已保存')
    load()
  }).catch(() => {})
}

onMounted(load)
</script>

<style scoped>
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
.record-title {
  margin: 20px 0 10px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  border-left: 3px solid #409eff;
  padding-left: 8px;
}
</style>
