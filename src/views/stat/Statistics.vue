<template>
  <div>
    <el-row :gutter="16">
      <el-col :span="6" v-for="s in statCards" :key="s.label">
        <el-card shadow="never">
          <div class="stat-num">{{ s.value }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top:16px">
      <el-col :span="16">
        <el-card shadow="never">
          <div class="card-title">近 7 天发布量趋势</div>
          <div id="chart-trend" style="height:300px"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <div class="card-title">内容类型占比</div>
          <div id="chart-pie" style="height:300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" style="margin-top:16px">
      <div class="card-title">圈子热度 Top 5（按发帖量）</div>
      <div id="chart-hot" style="height:280px"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getStatistics } from '@/api/stat'

const stats = ref({
  userCount: 0,
  postCount: 0,
  circleCount: 0,
  pendingReportCount: 0,
  trend: { dates: [], values: [] },
  pie: [],
  hot: []
})

const statCards = computed(() => [
  { label: '用户总数', value: stats.value.userCount },
  { label: '帖子总数', value: stats.value.postCount },
  { label: '圈子总数', value: stats.value.circleCount },
  { label: '待处理举报', value: stats.value.pendingReportCount }
])

let charts = {}

function render() {
  const trendEl = document.getElementById('chart-trend')
  const pieEl = document.getElementById('chart-pie')
  const hotEl = document.getElementById('chart-hot')
  if (!trendEl || !pieEl || !hotEl) return

  // 先销毁旧实例，避免重复进入页面时叠加
  Object.values(charts).forEach(c => c.dispose())
  charts = {}

  // 折线图
  charts.trend = echarts.init(trendEl)
  charts.trend.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 45, right: 20, top: 30, bottom: 35 },
    xAxis: { type: 'category', boundaryGap: false, data: stats.value.trend.dates },
    yAxis: { type: 'value', name: '篇' },
    series: [{
      type: 'line',
      smooth: true,
      symbolSize: 7,
      areaStyle: { opacity: 0.25 },
      data: stats.value.trend.values
    }]
  })

  // 饼图
  charts.pie = echarts.init(pieEl)
  charts.pie.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} 篇 ({d}%)' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['45%', '68%'],
      center: ['50%', '45%'],
      label: { formatter: '{b}\n{d}%' },
      data: stats.value.pie
    }]
  })

  // 条形图（横向：类目放在 Y 轴）
  charts.hot = echarts.init(hotEl)
  charts.hot.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 110, right: 40, top: 20, bottom: 30 },
    xAxis: { type: 'value', name: '发帖量' },
    yAxis: { type: 'category', data: stats.value.hot.map(h => h.name) },
    series: [{
      type: 'bar',
      barWidth: 18,
      itemStyle: { borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: 'right' },
      data: stats.value.hot.map(h => h.value)
    }]
  })
}

function onResize() {
  Object.values(charts).forEach(c => c.resize())
}

onMounted(async () => {
  stats.value = await getStatistics()
  await nextTick()      // 等 DOM 渲染出来，否则拿不到容器
  render()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  Object.values(charts).forEach(c => c.dispose())
})
</script>

<style scoped>
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
</style>
