import request from '@/utils/request'
import { findSensitive } from '@/api/sensitive'

const USE_MOCK = true

export const circleOptions = ['学习资料', '校园活动', '兴趣爱好']

const contents = [
  '这是帖子正文示例，用于演示后台的内容预览。',
  '低价出售教材，加微信详聊，价格可议。',
  '期末代考，包过，需要的私聊。',
  '刷单兼职，日结，轻松赚钱。'
]

let mockPosts = Array.from({ length: 25 }, (_, i) => {
  const titles = ['期末复习资料整理', '图书馆占座攻略', '篮球社招新', '二手教材转让', '考研经验分享']
  const authors = ['林小满', '陈子昂', '苏晓棠', '王梓涵', '赵一鸣']
  return {
    id: 8001 + i,
    title: titles[i % 5] + '（第' + (i + 1) + '期）',
    author: authors[(i + 2) % 5],
    circle: circleOptions[i % 3],
    type: i % 4 === 0 ? '视频' : '图文',
    status: i % 8 === 0 ? 1 : 0,
    createTime: '2026-11-' + String(12 + (i % 9)).padStart(2, '0') + ' 15:' + String(10 + (i % 40)).padStart(2, '0'),
    content: contents[i % 4]
  }
})

export async function getPosts(params) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 200))
    const {
      page = 1, size = 10, keyword = '', circle = '',
      dateRange = [], hasSensitive = false
    } = params

    const f = mockPosts.filter(p => {
      if (keyword && !p.title.includes(keyword)) return false
      if (circle && p.circle !== circle) return false
      if (dateRange && dateRange.length === 2) {
        const d = p.createTime.slice(0, 10)
        if (d < dateRange[0] || d > dateRange[1]) return false
      }
      if (hasSensitive && findSensitive(p.title + p.content).length === 0) return false
      return true
    })

    const records = f
      .slice((page - 1) * size, page * size)
      .map(p => ({ ...p, sensitive: findSensitive(p.title + p.content) }))

    return { records, total: f.length }
  }

  return request.get('/admin/posts', { params })
}

export async function deletePost(id) {
  if (USE_MOCK) {
    mockPosts = mockPosts.filter(p => p.id !== id)
    return
  }
  return request.delete(`/admin/posts/${id}`)
}
