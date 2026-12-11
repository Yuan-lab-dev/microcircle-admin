<template>
  <el-card shadow="never">
    <div class="card-title">内容管理</div>

    <el-form :inline="true">
      <el-form-item label="标题关键词">
        <el-input v-model="query.keyword" placeholder="按标题搜索" clearable
                  style="width:160px" @keyup.enter="search" />
      </el-form-item>
      <el-form-item label="所属圈子">
        <el-select v-model="query.circle" placeholder="全部" clearable style="width:130px">
          <el-option v-for="c in circleOptions" :key="c" :label="c" :value="c" />
        </el-select>
      </el-form-item>
      <el-form-item label="发布时间">
        <el-date-picker v-model="query.dateRange" type="daterange"
                        value-format="YYYY-MM-DD" range-separator="至"
                        start-placeholder="开始" end-placeholder="结束" style="width:220px" />
      </el-form-item>
      <el-form-item label="敏感词">
        <el-switch v-model="query.hasSensitive" active-text="仅看命中" @change="search" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="success" @click="exportAll">导出 Excel</el-button>
        <el-button @click="openWords">敏感词设置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="list" v-loading="loading" border stripe>
      <template #empty>
        <el-empty description="暂无内容数据" :image-size="90" />
      </template>

      <el-table-column prop="id" label="ID" width="90" />
      <el-table-column prop="title" label="标题" show-overflow-tooltip min-width="180" />
      <el-table-column label="敏感词" width="170">
        <template #default="{ row }">
          <template v-if="row.sensitive && row.sensitive.length">
            <el-tag v-for="w in row.sensitive" :key="w" type="danger" size="small"
                    style="margin-right:4px">{{ w }}</el-tag>
          </template>
          <span v-else style="color:#c0c4cc">—</span>
        </template>
      </el-table-column>
      <el-table-column prop="author" label="作者" width="100" />
      <el-table-column prop="circle" label="所属圈子" width="110" />
      <el-table-column label="类型" width="80">
        <template #default="{ row }">
          <el-tag :type="row.type === '视频' ? 'warning' : ''">{{ row.type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="发布时间" width="160" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="view(row)">预览</el-button>
          <el-button link type="danger" @click="del(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination style="margin-top:16px;justify-content:flex-end"
      v-model:current-page="query.page" v-model:page-size="query.size"
      :total="total" :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next" @change="load" />
  </el-card>

  <!-- 内容预览 -->
  <el-dialog v-model="visible" title="内容预览" width="560px">
    <template v-if="current">
      <el-alert v-if="current.sensitive && current.sensitive.length"
                type="error" :closable="false" style="margin-bottom:12px"
                :title="'命中敏感词：' + current.sensitive.join('、')" />

      <el-descriptions :column="2" border>
        <el-descriptions-item label="标题" :span="2">{{ current.title }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ current.author }}</el-descriptions-item>
        <el-descriptions-item label="所属圈子">{{ current.circle }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ current.type }}</el-descriptions-item>
        <el-descriptions-item label="发布时间">{{ current.createTime }}</el-descriptions-item>
      </el-descriptions>
      <p class="post-content">{{ current.content }}</p>
      <div class="media-box">［图片 / 视频占位］</div>
    </template>
  </el-dialog>

  <!-- 敏感词词库 -->
  <el-dialog v-model="wordsVisible" title="敏感词词库" width="520px">
    <el-alert type="info" :closable="false" style="margin-bottom:12px"
              title="每行一个词，保存后立即生效（当前保存在本浏览器，接入后端后改为写数据库）" />
    <el-input v-model="wordsText" type="textarea" :rows="8" placeholder="每行一个敏感词" />
    <template #footer>
      <el-button @click="wordsVisible = false">取消</el-button>
      <el-button type="primary" @click="saveWordsClick">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPosts, deletePost, circleOptions } from '@/api/post'
import { exportExcel } from '@/utils/export'
import { getWords, saveWords } from '@/api/sensitive'

const query = reactive({
  keyword: '', circle: '', dateRange: [],
  hasSensitive: false, page: 1, size: 10
})
const list = ref([])
const total = ref(0)
const loading = ref(false)

const visible = ref(false)
const current = ref(null)

const wordsVisible = ref(false)
const wordsText = ref('')

async function load() {
  loading.value = true
  try {
    const d = await getPosts(query)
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

function reset() {
  query.keyword = ''
  query.circle = ''
  query.dateRange = []
  query.hasSensitive = false
  query.page = 1
  load()
}

function view(row) { current.value = row; visible.value = true }

function del(row) {
  ElMessageBox.confirm(`确认删除内容「${row.title}」？`, '提 示', { type: 'warning' })
    .then(async () => {
      try {
        await deletePost(row.id)
        ElMessage.success('已删除')
        load()
      } catch (e) {
        ElMessage.error('删除失败，请重试')
      }
    })
    .catch(() => {})
}

async function exportAll() {
  const d = await getPosts({ ...query, page: 1, size: 9999 })
  if (!d.records.length) return ElMessage.warning('没有可导出的数据')

  exportExcel(d.records, [
    { label: 'ID', prop: 'id' },
    { label: '标题', prop: 'title' },
    { label: '作者', prop: 'author' },
    { label: '所属圈子', prop: 'circle' },
    { label: '类型', prop: 'type' },
    { label: '命中敏感词', prop: 'sensitive', format: v => (v && v.length ? v.join('、') : '无') },
    { label: '发布时间', prop: 'createTime' }
  ], '内容列表')

  ElMessage.success(`已导出 ${d.records.length} 条`)
}

function openWords() {
  wordsText.value = getWords().join('\n')
  wordsVisible.value = true
}

function saveWordsClick() {
  const arr = wordsText.value.split('\n').map(s => s.trim()).filter(Boolean)
  if (!arr.length) return ElMessage.warning('至少保留一个敏感词')
  saveWords(arr)
  wordsVisible.value = false
  ElMessage.success(`已保存 ${arr.length} 个敏感词`)
  load()
}

onMounted(load)
</script>

<style scoped>
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
</style>
