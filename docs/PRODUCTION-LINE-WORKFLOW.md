# FuzzStar Web Frontend · 产线工序 → 开发流程对照

版本：`0.2.0` · 需求编号：`FSF-2026-12-26-01` · 公开仓库 `FuzStar/FuzzStar_Web_Frontend`（沿用开放 PR #1 分支）。

| 产线工序 | 开发侧落地 | 本项目对应文件/命令 |
| --- | --- | --- |
| 喷码注册 | 版本号、需求编号、构建 ID 追踪 | `package.json` version、`nuxt.config.ts` `data-build` 与 `build-version` / `build-id` / `build-requirement` meta、控制台水印 |
| SMT | 基础依赖与骨架 | Nuxt 4.7 + Vue 3.5 + Pinia 4 + Nuxt UI 4 + Three.js + markdown-it，`package-lock.json` 锁定 |
| 手插件 | 定制模块手动集成 | `useApi` 请求层、`useAuthStore` 会话刷新单飞、`useMarkdown` 安全渲染、`useAdmin` 权限感知 |
| AOI | 静态扫描、代码审计 | `npm run audit:code`：`v-html` / `innerHTML` / `eval` 汇聚点、硬编码凭据、外链 `rel`、安全头、Markdown 与请求路径校验 |
| 锣板 | 模块解耦 | 页面 `app/pages/**`、组件 `app/components/**`、状态 `app/stores/**`、工具 `app/composables/**` |
| 钩线 | 接口、路由、代理链路 | Nuxt 路由、`nitro.routeRules` 代理 `/api` `/auth` `/media`、Bearer 注入与 401 自动刷新单飞 |
| 穿麦拉片 | 隔离边界、权限控制 | 主题采纳仅作者本人；管理台 `useAdmin.can` + 服务端权限校验；请求路径防外带 Bearer；安全响应头/CSP；演示数据仅显式开关开启 |
| 点胶 | 兜底容错、异常捕获 | API 非零业务码与 HTTP 错误统一抛出；Markdown 协议白名单；登录回跳校验；演示回退限定 `NUXT_PUBLIC_DEMO=true` |
| 装壳 | 统一入口封装 | `useApi.request` 统一请求、`useAdmin.call` 统一管理调用、`renderMarkdown` 统一渲染、`LoadError` 统一错误态 |
| 冲压 | 固化配置、锁定参数 | `package.json` 精确版本与 `overrides`、`typescript.strict`、`nuxt.config.ts` 固化 CSP/HSTS/权限策略 |
| 合盖 | 全量集成 | `npm run verify`（静态审计→类型检查→构建→冒烟→回归→老化）与 CI 全流程 |
| 半成品测试 | 冒烟测试 | `npm run smoke` 启动真实 `.output` 服务校验 5 条路由 200、HTML 标题、版本水印与安全响应头 |
| 超声 | 核心链路绑定、持久化 | 认证令牌本地持久化、刷新令牌单飞、管理台 console 快照 `useState`、论坛采纳/回复链路 |
| 镭雕 | 埋点、日志、版本水印 | 构建 meta + 控制台版本水印、`data-build` 属性、CI 产物包名带 commit SHA |
| 老化 | 长时间压力测试 | `npm run test:soak`（CI 8 秒 8 并发、每周 5 分钟 `soak.yml` 16 并发），监控 SSR 进程 RSS |
| 二次测试 | 全量回归 + 边界 | `npm run test:regression`：越权采纳、演示回退、登录开放重定向、`safeMediaUrl`、XSS 汇聚点、管理权限、安全头 |
| 包装 | 打包构建产物 | CI 打包 `release/fuzzstar-web-frontend-<sha>.tar.gz` 并上传 `.output` 与压缩包 Artifact |

## 本轮安全与代码修复

- **论坛采纳越权（P1）**：`app/pages/forum/topic/[id].vue` 的 `canAccept` 原先写成 `auth.userId === topic.authorId || auth.isLogged`，任意登录用户都能采纳/取消采纳答案；改为仅主题作者本人，并在 `accept()` 内加二次守卫。
- **真实错误不再伪装演示数据（P2）**：`topic/[id]`、`post/[id]`、`index`、`explore`、`forum/index`、`notifications`、`u/[id]` 原先任意 `catch` 都回退演示数据，会把 401/403/404/500 伪装成正常内容；统一增加 `demoFallbackEnabled()`，仅 `NUXT_PUBLIC_DEMO=true` 时启用，真实错误展示错误提示，主题/动态/主页支持重新加载。
- **安全响应头**：`nuxt.config.ts` 对所有路由增加 CSP（`object-src 'none'`、`frame-ancestors 'none'`、`base-uri 'self'`）、`X-Frame-Options: DENY`、`X-Content-Type-Options: nosniff`、`X-XSS-Protection: 0`、`Referrer-Policy`、`Permissions-Policy`、COOP、HSTS。Nuxt SSR 主题脚本需内联执行，因此 `script-src` 保留 `'unsafe-inline'`，XSS 主要依靠 Markdown `html:false` + 协议白名单 + Vue 文本转义。
- **XSS 复核**：`v-html` 仅允许主题页的 `renderMarkdown()` 与 `html` 计算属性，Markdown 禁用原始 HTML、只允许 `http(s)/mailto/站内相对路径/锚点`，外链强制 `target=_blank` + `rel="noopener noreferrer nofollow ugc"`，图片加 `lazy` + `no-referrer`；其它页面均为 Vue 文本插值。`PostCard` 的 `safeMediaUrl`、`useApi` 路径防外带、登录 `redirect` 校验继续通过回归断言。
- **SVG 动效强化**：按钮/链接内 Lucide 与原生内联 SVG 统一弹性过冲；新增心跳（heart/bookmark）、摇铃（bell）、箭头冲刺、发送、搜索、旋转、加号、叉号/删除抖动等专用关键帧与彩色光晕；`prefers-reduced-motion` 下全部关闭。
- **构建追溯与语义化版本**：版本提升至 `0.2.0`，所有 SSR 页面输出 `data-build`、`build-version`、`build-id`、`build-requirement` 与运行时控制台水印。
- **产线门禁**：新增静态审计/冒烟/回归/老化脚本，CI 上传 `.output` + `release/*.tar.gz` Artifact，并增加每周定时老化 workflow。

## 验证命令

```bash
npm ci
npm run audit:code
npm run typecheck
npm run build
npm run smoke
npm run test:regression
SOAK_MS=8000 npm run test:soak
```
