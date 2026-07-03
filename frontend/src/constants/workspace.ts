import type { ModuleKey, NavItem, WorkspaceFormState } from '../types'

export const navItems: NavItem[] = [
  { key: 'overview', label: '工作台总览', description: '查看产品能力、运行模式和最近记录' },
  { key: 'jd-analysis', label: 'JD 分析', description: '提取关键词、技能要求和风险项' },
  { key: 'resume-match', label: '简历匹配', description: '对照 JD 输出匹配度与优化建议' },
  { key: 'project-rewrite', label: '项目改写', description: '把项目经历改成招聘表达' },
  { key: 'interview', label: '模拟面试', description: '基于 JD 和简历生成问题' },
  { key: 'answer-score', label: '回答评分', description: '对单条回答进行结构化打分' },
  { key: 'history', label: '历史记录', description: '回看每次分析与优化结果' },
]

export const pageMeta: Record<ModuleKey, { title: string; description: string }> = {
  overview: {
    title: 'OfferPilot 工作台',
    description: '选择一个模块开始。',
  },
  'jd-analysis': {
    title: 'JD 分析',
    description: '输入岗位描述并生成结构化分析。',
  },
  'resume-match': {
    title: '简历匹配分析',
    description: '对照岗位要求查看简历匹配度。',
  },
  'project-rewrite': {
    title: '项目经历改写',
    description: '将项目经历改写成更适合投递的表达。',
  },
  interview: {
    title: '模拟面试',
    description: '根据岗位和简历生成模拟问题。',
  },
  'answer-score': {
    title: '回答评分',
    description: '对回答内容进行结构化评分。',
  },
  history: {
    title: '历史记录',
    description: '查看历史分析结果。',
  },
}

export const defaultFormState: WorkspaceFormState = {
  jdText:
    '招聘前端开发工程师（AI 应用方向），负责 React 中后台系统开发、AI 产品交互设计、Node.js 接口联调，熟悉 TypeScript、组件化开发、接口封装和复杂表单场景，有 LLM 接入、Prompt 设计或流式输出经验优先。',
  resumeText:
    '3 年前端开发经验，主力技术栈 Vue3 + TypeScript，负责过 ToB 中后台系统、官网矩阵和图像处理项目，熟悉组件封装、性能优化、工程化建设，也在补充 React、Node.js 和 AI 应用接入能力。',
  projectText:
    '负责公司内部协同办公系统从 0 到 1 建设，完成权限体系、流程配置、复杂列表和实时消息模块开发，推动组件化改造与性能优化。',
  targetRole: '前端开发工程师（AI 应用方向）',
  highlightSkills: 'React、TypeScript、Node.js、AI 应用接入、复杂交互',
  focusArea: '项目经历深挖、性能优化、AI 产品落地',
  question: '请介绍一个你主导的前端项目，以及你是如何平衡业务需求和技术方案的？',
  answer:
    '我主导过一个内部协同办公系统建设，前期重点梳理了角色权限、流程和消息链路，技术上通过组件化和接口抽象提升了页面复用性，同时针对复杂列表做了渲染和请求优化。',
}
