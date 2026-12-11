# 微圈 MicroCircle 管理端接口契约

- 版本：v1.0
- 更新日期：2026-12-11
- 编写：袁东花（Web 管理后台）
- 状态：待后端确认

## 一、通用约定

| 项目 | 约定 |
|---|---|
| 基础路径 | `/api` |
| 请求格式 | JSON |
| 鉴权方式 | 请求头 Authorization: Bearer <token> |
| 统一返回 | { code, message, data } |
| 分页参数 | page 从 1 开始、size |
| 分页返回 | data.records / data.total |
| 时间格式 | yyyy-MM-dd HH:mm:ss |
| 删除方式 | 逻辑删除（status=1），并写操作日志 |

### 错误码

| code | 含义 | 前端处理 |
|---|---|---|
| 200 | 成功 | 正常渲染 |
| 400 | 参数错误 | 弹出 message |
| 401 | 未登录 | 清 token 跳登录页 |
| 403 | 无权限 | 提示无权限 |
| 404 | 不存在 | 提示并刷新 |
| 500 | 服务端异常 | 提示服务器异常 |

## 二、认证

### 2.1 管理员登录

POST /api/auth/login

请求：
{ "username": "admin", "password": "123456" }

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "token": "eyJhbGciOi...",
    "role": "ADMIN",
    "nickname": "袁东花"
  }
}

说明：
- role 取值 ADMIN / CIRCLE_OWNER / STUDENT
- 非 ADMIN 不允许进入管理端
- 账号或密码错误返回 400，提示统一为“账号或密码错误”

## 三、用户管理

### 3.1 用户分页查询

GET /api/admin/users?page=1&size=10&keyword=林&status=0

参数：page、size、keyword（昵称模糊）、status（0 正常 / 1 已删除，不传为全部）

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "records": [
      {
        "id": 20240001,
        "nickname": "林小满1",
        "phone": "138****1000",
        "status": 0,
        "createTime": "2026-11-10 10:10"
      }
    ],
    "total": 25
  }
}

### 3.2 删除用户

DELETE /api/admin/users/{id}

返回：{ "code": 200, "message": "ok", "data": null }

说明：逻辑删除 status=1，写 audit_log（DELETE_USER）；重复删除返回 200。

## 四、内容管理

### 4.1 帖子分页查询

GET /api/admin/posts?page=1&size=10&circleId=101&keyword=教材&start=2026-11-01&end=2026-11-30&type=图文

参数：page、size、circleId、keyword（标题模糊）、start/end（yyyy-MM-dd，含边界）、type（图文/视频）

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "records": [
      {
        "id": 8001,
        "title": "二手教材转让（第4期）",
        "author": "林小满3",
        "circleName": "学习资料共享",
        "type": "图文",
        "status": 0,
        "createTime": "2026-11-12 15:00"
      }
    ],
    "total": 25
  }
}

### 4.2 帖子详情

GET /api/admin/posts/{id}

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "id": 8001,
    "title": "二手教材转让（第4期）",
    "content": "正文……",
    "author": "林小满3",
    "circleName": "学习资料共享",
    "type": "图文",
    "mediaUrls": ["http://localhost:9000/bucket/a.jpg"],
    "createTime": "2026-11-12 15:00",
    "status": 0
  }
}

说明：mediaUrls 为可直接访问的地址（完整 URL 或相对路径，需前端可拼接）。

### 4.3 删除帖子

DELETE /api/admin/posts/{id}

返回：{ "code": 200, "message": "ok", "data": null }

说明：逻辑删除，写 audit_log（DELETE_POST）。

## 五、圈子管理

### 5.1 圈子列表

GET /api/admin/circles?keyword=考研&type=公开

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "records": [
      {
        "id": 101,
        "name": "学习资料共享",
        "org": "计算机学院",
        "memberCount": 128,
        "type": "公开",
        "createTime": "2026-09-01"
      }
    ],
    "total": 8
  }
}

### 5.2 圈子成员列表

GET /api/admin/circles/{id}/members

返回：
{
  "code": 200,
  "message": "ok",
  "data": [
    { "nickname": "林小满1", "role": "圈主", "subscribed": true, "joinTime": "2026-10-10" }
  ]
}

说明：subscribed 来自 circle_member.subscribe_status，体现“加入”与“订阅”分离。

### 5.3 修改圈子公告

PUT /api/admin/circles/{id}/notice

请求：{ "notice": "欢迎加入本圈子，请遵守社区规范。" }

返回：{ "code": 200, "message": "ok", "data": null }

### 5.4 解散圈子

DELETE /api/admin/circles/{id}

返回：{ "code": 200, "message": "ok", "data": null }

说明：圈子逻辑删除，成员关系置无效，圈内帖子下架，写 audit_log（DISSOLVE_CIRCLE）。

## 六、举报审核

### 6.1 举报列表

GET /api/admin/reports?page=1&size=10&status=0

status：0 待处理 / 1 已删除内容 / 2 已忽略，不传为全部

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "records": [
      {
        "id": 1,
        "reporter": "林小满3",
        "targetId": 8001,
        "targetTitle": "二手教材转让（第4期）",
        "reason": "广告推广",
        "status": 0,
        "createTime": "2026-11-20 10:20"
      }
    ],
    "total": 6
  }
}

### 6.2 处理举报

PUT /api/admin/reports/{id}

请求：{ "action": "delete" }

action：delete（删除内容，状态置 1）/ ignore（忽略，状态置 2）

返回：{ "code": 200, "message": "ok", "data": null }

## 七、运营统计

### 7.1 概览数据

GET /api/admin/statistics/overview

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "userCount": 25,
    "postCount": 25,
    "circleCount": 8,
    "pendingReportCount": 3,
    "trend": {
      "dates": ["12-04", "12-05", "12-06", "12-07", "12-08", "12-09", "12-10"],
      "values": [12, 18, 15, 22, 30, 26, 34]
    },
    "pie": [
      { "name": "图文", "value": 19 },
      { "name": "视频", "value": 6 }
    ],
    "hot": [
      { "name": "学习资料共享", "value": 56 },
      { "name": "考研交流", "value": 42 }
    ]
  }
}

说明：trend 为近 7 天发帖量（升序）；hot 按发帖量降序取前 5；统计范围 post.status=0。

## 八、个人中心

### 8.1 我的信息

GET /api/admin/profile

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "id": 1,
    "username": "admin",
    "nickname": "袁东花",
    "role": "ADMIN",
    "org": "计算机与软件学院",
    "phone": "138****2024",
    "email": "example@example.com",
    "lastLogin": "2026-12-10 22:41",
    "loginCount": 37,
    "scope": "全局管理：用户、内容、圈子、举报审核"
  }
}

### 8.2 修改个人信息

PUT /api/admin/profile

请求：{ "nickname": "李四", "phone": "13800001111", "email": "a@b.com" }

返回：{ "code": 200, "message": "ok", "data": null }

### 8.3 操作日志

GET /api/admin/logs?page=1&size=10&type=删除用户

type 取值：登录 / 删除用户 / 删除内容 / 解散圈子 / 修改公告 / 处理举报

返回：
{
  "code": 200,
  "message": "ok",
  "data": {
    "records": [
      {
        "id": 1,
        "type": "删除用户",
        "target": "用户「林小满1」",
        "result": "成功",
        "createTime": "2026-12-10 21:15"
      }
    ],
    "total": 10
  }
}

### 8.4 管理关系树

GET /api/admin/manage-tree

返回：
{
  "code": 200,
  "message": "ok",
  "data": [
    {
      "name": "平台管理员",
      "role": "平台管理员",
      "children": [
        { "name": "林小满", "role": "圈主", "children": [ { "name": "陈子昂", "role": "普通用户" } ] }
      ]
    }
  ]
}

## 九、字段字典

| 表 | 关键字段 | 说明 |
|---|---|---|
| user | id / nickname / phone / status / create_time | status 0 正常 1 已删除 |
| post | id / title / content / author_id / circle_id / type / status / create_time | type 图文/视频 |
| circle | id / name / org / type / status / create_time | type 公开/私密 |
| circle_member | circle_id / user_id / role / subscribe_status / join_time | role 圈主/成员 |
| report | id / reporter_id / target_type / target_id / reason / status / create_time | status 0/1/2 |
| audit_log | id / admin_id / action / target / result / create_time | action 见 8.3 |

## 十、接口认领

| 章节 | 接口 | 负责人 |
|---|---|---|
| 2.1 | 管理员登录 | 周威宇 |
| 3.1 / 3.2 | 用户查询 / 删除 | 周威宇 |
| 4.1 - 4.3 | 帖子查询 / 详情 / 删除 | 李振洲 |
| 5.1 - 5.4 | 圈子列表 / 成员 / 公告 / 解散 | 周威宇 |
| 6.1 / 6.2 | 举报列表 / 处理 | 李振洲 |
| 7.1 | 统计概览 | 周威宇 + 李振洲 |
| 8.1 - 8.4 | 个人中心 | 周威宇 |

前端联调与契约维护：袁东花

## 十一、变更记录

| 版本 | 日期 | 内容 | 修改人 |
|---|---|---|---|
| v1.0 | 2026-12-11 | 初版，覆盖管理端全部接口 | 袁东花 |
