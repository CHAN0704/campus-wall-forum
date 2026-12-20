# 学院墙 · Campus Wall Forum

以石家庄铁路职业技术学院为背景的校园社区原型。论坛首页包含分类、搜索、帖子卡片和热门榜；详情页展示帖子、点赞、收藏和楼中楼评论；独立后台展示数据看板、帖子审核和用户管理。该项目是个人作品，不代表学院官方服务。

## 截图

| 论坛首页 | 帖子详情 |
| --- | --- |
| ![论坛首页](docs/images/home.jpg) | ![帖子详情](docs/images/post.jpg) |

| 后台数据看板 | 后台帖子审核 |
| --- | --- |
| ![后台数据看板](docs/images/admin-dashboard.jpg) | ![后台帖子审核](docs/images/admin-moderation.jpg) |

截图来自旧版论坛实际界面。帖子、评论、账号和后台指标均为演示数据。

## 快速预览

需要 Node.js 22 或 24。在仓库根目录执行：

```sh
cd frontend
npm ci
npm run dev
```

- 论坛：[http://127.0.0.1:3100/](http://127.0.0.1:3100/)
- 后台样例：[http://127.0.0.1:3100/admin?demo=admin](http://127.0.0.1:3100/admin?demo=admin)

默认是只读演示，不需要 MongoDB、真实账号或网络 API；预览的操作不会产生真实帖子或审批。前端用 React、Vite 和 Tailwind CSS。

## 在本机体验发帖与审核

1. 启动本地 MongoDB，使用独立数据库 `campus_wall_demo`，不要连接真实数据库。
2. 进入 `backend/`，运行 `npm ci`。复制 `.env.example` 为 `.env` 并配置至少 32 字符的随机 `JWT_SECRET`；后端默认只监听 `127.0.0.1:5100`。
3. 设置 `DEMO_USERNAME`、`DEMO_EMAIL`（使用 `@example.invalid`）、`DEMO_PASSWORD`（自设、至少 16 字符且不超过 72 UTF-8 字节）和 `DEMO_ROLE`（`admin` 或 `user`），运行 `npm run account:create` 创建本地账号。建议分别创建管理员和普通用户，创建后清除密码环境变量。
4. 在 `backend/` 运行 `npm start`；在另一个终端的 `frontend/` 运行 `npm run dev -- --mode connected`。使用新浏览器窗口登录，避免沿用预览页面的演示状态。

本机 API 使用 Express 和 MongoDB。发布版不含线上数据、微信二维码、第三方注册/验证码接入、图片上传和旧后台部署更新入口；它不是可直接上线的生产版本。

## 许可证

本项目中作者有权授权的源码和文档采用 [MIT 许可证](LICENSE)。第三方依赖遵循各自许可证。学院名称仅用于说明项目背景，不代表官方授权或背书；截图仅用于展示，不在本项目 MIT 授权范围内。
