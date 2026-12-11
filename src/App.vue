<template>
  <router-view />
</template>

<style>
body { margin: 0; font-family: -apple-system, "Microsoft YaHei", sans-serif; background: #f0f2f5; }
.login-wrap { height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #1f2d3d, #409eff); }
.login-card { width: 380px; background: #fff; border-radius: 8px; padding: 32px 32px 24px; box-shadow: 0 8px 24px rgba(0,0,0,.25); }
.login-title { text-align: center; font-size: 20px; font-weight: 600; color: #303133; }
.login-sub { text-align: center; font-size: 12px; color: #909399; margin: 6px 0 24px; }
.layout { display: flex; height: 100vh; }
.aside { width: 210px; background: #2b3a4a; flex: 0 0 210px; }
.logo { height: 60px; line-height: 60px; text-align: center; color: #fff; font-size: 16px; background: #23303d; }
.menu-item { padding: 0 20px; height: 48px; line-height: 48px; font-size: 14px; color: #bfcbd9; cursor: pointer; }
.menu-item:hover { background: #1f2d3d; }
.menu-item.active { background: #409eff; color: #fff; }
.main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.header { height: 60px; background: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; box-shadow: 0 1px 4px rgba(0,21,41,.08); }
.breadcrumb { font-size: 15px; font-weight: 600; color: #303133; }
.userinfo { font-size: 14px; color: #606266; }
.link { color: #409eff; cursor: pointer; }
.content { padding: 16px; overflow: auto; flex: 1; }
.card-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 14px; }
.post-content { margin-top: 16px; color: #606266; line-height: 1.8; }
.media-box { margin-top: 16px; height: 120px; background: #f5f7fa; border: 1px dashed #dcdfe6; color: #909399; display: flex; align-items: center; justify-content: center; }
.stat-num { font-size: 26px; font-weight: 600; color: #303133; }
.stat-label { margin-top: 6px; font-size: 13px; color: #909399; }
</style>
