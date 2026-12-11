import request from '@/utils/request'

const USE_MOCK = true

export async function getStatistics() {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 200))
    return {
      userCount: 25,
      postCount: 25,
      circleCount: 8,
      pendingReportCount: 3,
      trend: {
        dates: ['12-04', '12-05', '12-06', '12-07', '12-08', '12-09', '12-10'],
        values: [12, 18, 15, 22, 30, 26, 34]
      },
      pie: [
        { name: '图文', value: 19 },
        { name: '视频', value: 6 }
      ],
      hot: [
        { name: '摄影爱好者', value: 18 },
        { name: '校园乐队', value: 24 },
        { name: '篮球社', value: 31 },
        { name: '考研交流', value: 42 },
        { name: '学习资料共享', value: 56 }
      ]
    }
  }
  return request.get('/admin/statistics/overview')
}
