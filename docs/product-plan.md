# OfferPilot - AI 求职工作台 MVP 方案

## 1. 项目命名建议

- 最终名称：`OfferPilot`
- 备选 1：`JobCopilot Studio`
- 备选 2：`OfferBoost Workspace`
- 备选 3：`HireFlow AI`

命名原则：
- 听起来更像真实产品，而不是玩具 demo
- 兼顾简历可读性与英文技术项目命名习惯
- 便于后续扩展到 `RAG / Agent / Python / Docker`

## 2. 产品方案与页面结构

### 产品定位

`OfferPilot` 面向求职场景，帮助候选人围绕“岗位理解 -> 简历优化 -> 项目包装 -> 面试准备 -> 复盘沉淀”形成闭环。

### 核心页面

1. 工作台总览
- 展示产品价值、能力标签、AI 服务状态
- 展示最近历史记录和当前运行模式

2. `JD 分析`
- 输入岗位描述
- 输出岗位关键词、核心技能、加分项、风险提示、求职建议

3. `简历匹配分析`
- 输入 JD 和简历内容
- 输出匹配度、强项、缺失项、优化建议、优先改进项

4. `项目经历改写`
- 输入项目经历、目标岗位和希望强化的技能
- 输出 STAR 风格改写、简历版要点、面试版话术

5. `模拟面试`
- 基于 JD 和简历生成问题
- 支持多问题场景，便于继续扩展为多轮追问

6. `回答评分`
- 输入问题和回答
- 输出维度评分、问题诊断、优化建议、参考回答方向

7. `历史记录`
- 展示每次分析结果摘要
- 支持回看与清空

### 页面布局

- 左侧：产品导航、能力标签、运行状态
- 顶部：页面标题、说明、快捷提示
- 右侧主区：输入表单 + 结构化结果卡片 + 历史记录

## 3. 前后端技术架构

### 前端

- `React 19 + TypeScript + Vite`
- 单页工作台结构，强调组件化与类型约束
- `fetch` 封装统一请求层
- 通过 `Vite proxy` 代理后端接口

### 后端

- `Node.js + Express`
- 按功能分为健康检查、分析类接口、历史记录接口
- 封装 DeepSeek 兼容 AI Client
- 当未配置 Key 时自动退化为本地 Mock，保证 MVP 可演示

### AI 能力层

- 统一 Prompt 模板
- 要求模型返回 JSON 结构
- 服务端解析 JSON，前端直接渲染结构化结果
- 预留后续扩展点：
  - `SSE 流式输出`
  - `RAG 检索`
  - `Agent / Workflow`
  - `Python 能力编排`

## 4. 目录结构

```text
AI_Job Hunting Platform/
  docs/
    product-plan.md
  frontend/
    src/
      components/
      lib/
      types/
      App.tsx
      App.css
      index.css
  server/
    src/
      data/
      lib/
      index.js
    data/
      history.json
  .env.example
  README.md
  package.json
```

## 5. 接口设计

### 系统接口

- `GET /api/health`
- `GET /api/history`
- `DELETE /api/history`

### AI 功能接口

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

### 返回格式原则

```json
{
  "success": true,
  "mode": "mock",
  "message": "分析完成",
  "data": {},
  "historyItem": {}
}
```

## 6. 存储设计

当前版本使用 `SQLite` 存储历史记录：

- 文件位置：`server/data/history.db`
- 核心表：`history_items`
- 字段：
  - `id`
  - `type`
  - `title`
  - `summary`
  - `created_at`
  - `payload_json`

兼容策略：

- 首次启动时自动检测旧的 `history.json`
- 若数据库为空且检测到旧文件，则自动迁移旧历史记录

后续可升级为：

- `PostgreSQL` 作为线上部署数据库
- 增加用户体系、收藏、版本对比等能力

## 7. 第一阶段开发计划

### Day 1
- 初始化前后端工程
- 跑通健康检查和代理
- 搭建产品化工作台页面

### Day 2
- 实现 5 个 AI 核心接口
- 增加 Mock/真实 AI 双模式
- 打通历史记录落盘

### Day 3
- 优化结果展示结构
- 增加 `SSE` 流式分析体验
- 增加错误处理和空状态
- 准备部署说明与简历表述

## 8. MVP 范围确认

当前版本目标：

- 本地能直接运行
- 未配置 Key 也能演示
- 结构化输出适合前端展示
- 代码目录清晰，便于继续扩展
