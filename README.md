# 房屋人口信息管理系统前端

## 技术栈
- Vue 3
- Vite 5
- Element Plus
- Axios
- Vue Router

## 已包含页面
- 登录页
- 房屋管理页
- 房屋详情 / 住户管理抽屉
- 房屋新增/编辑弹窗
- 房屋内住户新增/编辑弹窗
- 导出入住人员表弹窗

## 已包含能力
- 房屋状态颜色区分：自住/出租/空户
- 人员标签颜色区分
- 房屋列表搜索和筛选
- 房屋内直接新增、编辑、删除住户
- 导出入住人员表，支持脱敏/不脱敏选择

## 启动方式
```bash
npm install
npm run dev
```

## 打包
```bash
npm run build
```

## 默认后端代理
Vite 已将 `/api` 代理到 `http://127.0.0.1:8080`

## 需要后端提供的接口
- POST /api/auth/login
- GET /api/house/list
- POST /api/house
- PUT /api/house/{id}
- DELETE /api/house/{id}
- GET /api/house/{houseId}/persons/current
- POST /api/house/{houseId}/person
- PUT /api/house/{houseId}/person/{personId}
- DELETE /api/house/{houseId}/person/{personId}
- GET /api/landlord/list
- GET /api/tag/list
- POST /api/export/house-residents

