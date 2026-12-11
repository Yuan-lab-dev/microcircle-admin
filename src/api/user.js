import request from '@/utils/request'

// 后端接口好了改成 false
const USE_MOCK = true

let mockUsers = Array.from({ length: 25 }, (_, i) => {
  const names = ['林小满', '陈子昂', '苏晓棠', '王梓涵', '赵一鸣']
  return {
    id: 20240001 + i,
    nickname: names[i % 5] + (i + 1),
    phone: '138****' + (1000 + i),
    status: i % 9 === 0 ? 1 : 0,
    createTime: '2026-11-' + String(10 + (i % 9)).padStart(2, '0') + ' 10:' + String(10 + (i % 40)).padStart(2, '0')
  }
})

export async function getUsers(params) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 200))
    const { page = 1, size = 10, keyword = '' } = params
    const f = mockUsers.filter(u => !keyword || u.nickname.includes(keyword))
    return { records: f.slice((page - 1) * size, page * size), total: f.length }
  }
  return request.get('/admin/users', { params })
}

export async function deleteUser(id) {
  if (USE_MOCK) {
    mockUsers = mockUsers.filter(u => u.id !== id)
    return
  }
  return request.delete(`/admin/users/${id}`)
}
