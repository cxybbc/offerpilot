# OfferPilot 部署说明

## 1. 本地 Node 方式启动

### 安装依赖

```bash
npm install
cd frontend && npm install
cd ../server && npm install
```

### 配置密钥

在 `server/.env` 中配置：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
SERVER_PORT=3000
```

### 启动项目

```bash
npm run dev
```

- 前端：`http://localhost:5173`
- 后端：`http://localhost:3000`

## 2. Docker Compose 启动

### 前置条件

- 已安装 `Docker`
- 已安装 `Docker Compose`
- 已在 `server/.env` 中配置模型密钥

### 启动

```bash
docker compose up --build
```

### 访问地址

- 前端：`http://localhost:8080`
- 后端：`http://localhost:3000`

说明：

- 前端容器由 `Nginx` 提供静态页面服务
- `/api` 请求会由 `Nginx` 反向代理到后端容器
- `SQLite` 数据文件会持久化到宿主机的 `server/data/`

### 停止服务

```bash
docker compose down
```

## 3. 部署建议

### 单机部署

- 适合本地演示或轻量云服务器
- 直接使用 `docker compose up -d --build`
- 通过 `Nginx / Caddy` 在服务器层做域名和 HTTPS 转发

### 线上优化建议

- 把 `server/.env` 改为平台密钥管理，不直接落盘
- 为后端增加访问日志与错误日志收集
- 将 `SQLite` 升级为 `PostgreSQL`
- 增加接口限流和基础鉴权

## 4. 演示建议

- 演示时优先展示 `JD 分析` 和 `简历匹配`
- 再展示 `SSE` 流式输出过程
- 最后展示 `历史记录 + 详情回看`，突出完整业务闭环
