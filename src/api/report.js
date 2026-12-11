import request from '@/utils/request'

const USE_MOCK = true

const now = () => {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

let mockReports = [
  {
    id: 1, reporter: '林小满3', targetTitle: '二手教材转让（第4期）', reason: '广告推广',
    status: 0, createTime: '2026-11-20 10:20',
    content: '原帖内容：低价出售教材，加微信详聊，价格可议。',
    handler: '', handleTime: '', handleRemark: ''
  },
  {
    id: 2, reporter: '苏晓棠7', targetTitle: '篮球社招新（第3期）', reason: '内容不实',
    status: 0, createTime: '2026-11-21 14:05',
    content: '原帖内容：招新信息与实际情况不符……',
    handler: '', handleTime: '', handleRemark: ''
  },
  {
    id: 3, reporter: '王梓涵9', targetTitle: '考研经验分享（第1期）', reason: '含敏感词',
    status: 0, createTime: '2026-11-22 09:30',
    content: '原帖内容：期末代考，包过，需要的私聊。',
    handler: '', handleTime: '', handleRemark: ''
  },
  {
    id: 4, reporter: '赵一鸣5', targetTitle: '校园乐队（第5期）', reason: '人身攻击',
    status: 1, createTime: '2026-11-18 16:40',
    content: '原帖内容已被删除。',
    handler: '袁东花', handleTime: '2026-11-18 17:02',
    handleRemark: '内容含人身攻击，已删除并通知作者'
  },
  {
    id: 5, reporter: '陈子昂2', targetTitle: '图书馆占座攻略（第2期）', reason: '重复发布',
    status: 2, createTime: '2026-11-17 11:12',
    content: '与已有帖子重复，判定不构成违规。',
    handler: '袁东花', handleTime: '2026-11-17 15:30',
    handleRemark: '内容属正常分享，判定为误报'
  },
  {
    id: 6, reporter: '林小满6', targetTitle: '志愿活动（第7期）', reason: '广告推广',
    status: 2, createTime: '2026-11-16 08:50',
    content: '正常志愿活动招募，判定为误报。',
    handler: '黄雪柔', handleTime: '2026-11-16 10:15',
    handleRemark: '核实为正常活动招募'
  }
]

export async function getReports(params) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 150))
    const { page = 1, size = 10, status = '' } = params || {}
    const f = mockReports.filter(r =>
      status === '' || status === null || status === undefined || r.status === status)
    return { records: f.slice((page - 1) * size, page * size), total: f.length }
  }
  return request.get('/admin/reports', { params })
}

/**
 * action: 'delete' 删除内容 | 'ignore' 忽略举报
 * extra: { handler, remark }
 */
export async function handleReport(id, action, extra = {}) {
  if (USE_MOCK) {
    const r = mockReports.find(x => x.id === id)
    if (r) {
      r.status = action === 'delete' ? 1 : 2
      r.handler = extra.handler || '管理员'
      r.handleTime = now()
      r.handleRemark = extra.remark || ''
    }
    return
  }
  return request.put(`/admin/reports/${id}`, { action, ...extra })
}
