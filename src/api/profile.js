import request from '@/utils/request'

const USE_MOCK = true

const delay = (ms = 150) => new Promise(r => setTimeout(r, ms))

export async function getProfile() {
  if (USE_MOCK) {
    await delay()
    return {
      role: '平台管理员',
      org: '计算机与软件学院',
      phone: '138****2024',
      email: 'example@example.com',
      lastLogin: new Date().toLocaleString(),
      loginCount: 37,
      scope: '全局管理：用户、内容、圈子、举报审核'
    }
  }
  return request.get('/admin/profile')
}

export async function updateProfile(data) {
  if (USE_MOCK) {
    await delay()
    return { ...data }
  }
  return request.put('/admin/profile', data)
}

let mockLogs = [
  { id: 1, type: '删除用户', target: '用户「林小满1」', result: '成功', createTime: '2026-12-10 21:15' },
  { id: 2, type: '删除内容', target: '帖子「二手教材转让（第4期）」', result: '成功', createTime: '2026-12-10 20:42' },
  { id: 3, type: '处理举报', target: '举报 #1（广告推广）', result: '已删除内容', createTime: '2026-12-10 20:40' },
  { id: 4, type: '修改公告', target: '圈子「学习资料共享」', result: '成功', createTime: '2026-12-09 18:03' },
  { id: 5, type: '解散圈子', target: '圈子「临时测试圈」', result: '成功', createTime: '2026-12-09 16:22' },
  { id: 6, type: '删除内容', target: '帖子「考研经验分享（第1期）」', result: '成功', createTime: '2026-12-08 15:10' },
  { id: 7, type: '处理举报', target: '举报 #2（内容不实）', result: '已忽略', createTime: '2026-12-08 11:05' },
  { id: 8, type: '删除用户', target: '用户「赵一鸣5」', result: '成功', createTime: '2026-12-07 19:30' },
  { id: 9, type: '删除内容', target: '帖子「篮球社招新（第3期）」', result: '成功', createTime: '2026-12-07 14:12' },
  { id: 10, type: '登录', target: '管理后台', result: '成功', createTime: '2026-12-07 09:01' }
]

export async function getOperationLogs(params) {
  if (USE_MOCK) {
    await delay()
    const { page = 1, size = 10, type = '' } = params || {}
    const f = mockLogs.filter(l => !type || l.type === type)
    return { records: f.slice((page - 1) * size, page * size), total: f.length }
  }
  return request.get('/admin/logs', { params })
}

export async function getManageTree() {
  if (USE_MOCK) {
    await delay()
    return [{
      name: '平台管理员',
      role: '平台管理员',
      children: [
        { name: '林小满', role: '圈主', children: [
          { name: '陈子昂', role: '普通用户' },
          { name: '苏晓棠', role: '普通用户' }
        ]},
        { name: '王梓涵', role: '圈主', children: [
          { name: '赵一鸣', role: '普通用户' }
        ]}
      ]
    }]
  }
  return request.get('/admin/manage-tree')
}
