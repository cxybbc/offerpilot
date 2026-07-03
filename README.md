# OfferPilot

一个面向求职场景的 AI Web 工作台，支持 `JD 分析`、`简历匹配`、`项目经历改写`、`模拟面试`、`回答评分` 和 `历史记录`。

## 技术栈

- 前端：`React 19 + TypeScript + Vite`
- 后端：`Node.js + Express`
- AI：`DeepSeek API` 兼容接入
- 存储：`SQLite` 历史记录库

## 项目特点

- 默认支持 `Mock` 模式，未配置 API Key 也能本地演示
- 结果结构化，适合做产品化 UI 展示
- `JD 分析` 支持 `SSE` 流式展示，结果会按阶段逐步进入页面
- 前后端分离，便于继续扩展 `SSE / RAG / Agent / Python`

## 快速启动

### 1. 安装依赖

```bash
npm install
cd frontend && npm install
cd ../server && npm install
```

### 2. 配置环境变量

优先在 `server/.env` 中配置，内容可参考根目录 `.env.example`：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
SERVER_PORT=3000
```

如果不配置 `DEEPSEEK_API_KEY`，系统会自动使用本地 Mock 模式。

### 3. 启动项目

```bash
npm run dev
```

- 前端：`http://localhost:5173`
- 后端：`http://localhost:3000`

## 目录说明

- `docs/product-plan.md`：产品方案、架构和开发计划
- `docs/deployment.md`：本地启动、Docker 和部署说明
- `docs/resume-project-summary.md`：项目简历描述与面试表达
- `docs/interview-script.md`：项目面试讲述提纲
- `frontend/`：React 前端
- `server/`：Express 后端

## 当前已支持接口

- `GET /api/health`
- `GET /api/history`
- `GET /api/history/:id`
- `DELETE /api/history`
- `POST /api/analyze/jd`
- `POST /api/stream/analyze/jd`
- `POST /api/stream/resume-match`
- `POST /api/stream/project-rewrite`
- `POST /api/stream/interview`
- `POST /api/stream/answer-score`
- `POST /api/analyze/resume-match`
- `POST /api/optimize/project-rewrite`
- `POST /api/interview/questions`
- `POST /api/interview/score`

## 后续增强方向

- `SSE` 流式输出
- `RAG` 职位知识库
- `Python` 评分/文本处理脚本
- `Docker` 一键部署

## Docker 启动

确保已在 `server/.env` 中配置密钥后执行：

```bash
docker compose up --build
```

- 前端：`http://localhost:8080`
- 后端：`http://localhost:3000`
