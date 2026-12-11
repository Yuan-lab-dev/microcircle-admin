import request from '@/utils/request'

const USE_MOCK = true

let mockCircles = [
  { id: 101, name: '学习资料共享', org: '计算机学院', memberCount: 128, type: '公开', createTime: '2026-09-01' },
  { id: 102, name: '考研交流', org: '全校', memberCount: 96, type: '公开', createTime: '2026-09-05' },
  { id: 103, name: '篮球社', org: '体育学院', memberCount: 45, type: '公开', createTime: '2026-09-10' },
  { id: 104, name: '摄影爱好者', org: '艺术设计学院', memberCount: 33, type: '私密', createTime: '2026-09-12' },
  { id: 105, name: '二手交易', org: '全校', memberCount: 210, type: '公开', createTime: '2026-09-15' },
  { id: 106, name: '编程竞赛', org: '计算机学院', memberCount: 58, type: '私密', createTime: '2026-09-20' },
  { id: 107, name: '校园乐队', org: '音乐学院', memberCount: 27, type: '公开', createTime: '2026-10-02' },
  { id: 108, name: '志愿活动', org: '全校', memberCount: 76, type: '公开', createTime: '2026-10-08' }
]

export async function getCircles(params) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 150))
    const { keyword = '', type = '' } = params || {}
    const f = mockCircles.filter(c =>
      (!keyword || c.name.includes(keyword)) && (!type || c.type === type))
    return { records: f, total: f.length }
  }
  return request.get('/admin/circles', { params })
}

export async function getCircleMembers(id) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 150))
    const names = ['林小满', '陈子昂', '苏晓棠', '王梓涵', '赵一鸣', '周威宇', '李振洲']
    const circle = mockCircles.find(c => c.id === id)
    const n = Math.min(circle?.memberCount || 8, 8)
    return Array.from({ length: n }, (_, i) => ({
      nickname: names[i % 7] + (i + 1),
      role: i === 0 ? '圈主' : '成员',
      subscribed: i % 3 !== 0,
      joinTime: '2026-10-' + String(10 + i).padStart(2, '0')
    }))
  }
  return request.get(`/admin/circles/${id}/members`)
}

export async function updateCircleNotice(id, notice) {
  if (USE_MOCK) return
  return request.put(`/admin/circles/${id}/notice`, { notice })
}

export async function deleteCircle(id) {
  if (USE_MOCK) {
    mockCircles = mockCircles.filter(c => c.id !== id)
    return
  }
  return request.delete(`/admin/circles/${id}`)
}
