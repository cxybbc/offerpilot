const {
  createInterviewQuestions,
  createJdAnalysis,
  createProjectRewrite,
  createResumeMatch,
  createAnswerScore,
} = require('../data/mockResponses')

const DEFAULT_PROVIDER = 'DeepSeek Compatible'

function getConfig() {
  return {
    apiKey: process.env.DEEPSEEK_API_KEY || '',
    baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  }
}

function getMode() {
  return getConfig().apiKey ? 'live' : 'mock'
}

function getHealthPayload() {
  const config = getConfig()
  return {
    status: 'ok',
    mode: getMode(),
    provider: DEFAULT_PROVIDER,
    model: config.model,
    timestamp: new Date().toISOString(),
  }
}

function buildPrompt(task, body) {
  switch (task) {
    case 'jd-analysis':
      return `你是一名资深招聘顾问。请基于以下岗位描述输出 JSON：
{
  "title": "string",
  "description": "string",
  "sections": [
    { "title": "岗位关键词", "items": [""] },
    { "title": "核心能力要求", "items": [""] },
    { "title": "加分项", "items": [""] },
    { "title": "风险提示", "items": [""] }
  ]
}
岗位描述：
${body.jdText}`
    case 'resume-match':
      return `你是一名资深技术面试官。请根据岗位描述和简历内容输出 JSON：
{
  "title": "string",
  "description": "string",
  "score": 0,
  "sections": [
    { "title": "匹配亮点", "items": [""] },
    { "title": "缺失项", "items": [""] },
    { "title": "优化建议", "items": [""] }
  ]
}
岗位描述：
${body.jdText}

简历内容：
${body.resumeText}`
    case 'project-rewrite':
      return `请将以下项目经历改写成更适合 ${body.targetRole} 的简历表达，输出 JSON：
{
  "title": "string",
  "description": "string",
  "sections": [
    { "title": "简历版表达", "items": [""] },
    { "title": "面试版表达", "items": [""] },
    { "title": "补充建议", "items": [""] }
  ]
}
项目经历：
${body.projectText}

希望突出技能：
${body.highlightSkills}`
    case 'interview':
      return `请根据以下信息生成模拟面试题，输出 JSON：
{
  "title": "string",
  "description": "string",
  "sections": [
    { "title": "核心问题", "items": [""] },
    { "title": "追问方向", "items": [""] }
  ]
}
岗位描述：
${body.jdText}

简历内容：
${body.resumeText}

重点方向：
${body.focusArea}`
    case 'answer-score':
      return `请作为面试官对候选人的回答进行评分，输出 JSON：
{
  "title": "string",
  "description": "string",
  "score": 0,
  "sections": [
    { "title": "评分维度", "items": [""] },
    { "title": "主要问题", "items": [""] },
    { "title": "优化建议", "items": [""] }
  ]
}
问题：
${body.question}

回答：
${body.answer}

目标岗位：
${body.role}`
    default:
      return ''
  }
}

function parseJsonFromContent(content) {
  const fencedMatch = content.match(/```json\s*([\s\S]*?)```/i)
  const raw = fencedMatch ? fencedMatch[1] : content
  const firstBrace = raw.indexOf('{')
  const lastBrace = raw.lastIndexOf('}')
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error('AI 返回内容无法解析为 JSON')
  }
  return JSON.parse(raw.slice(firstBrace, lastBrace + 1))
}

async function callLiveModel(task, body) {
  const config = getConfig()
  const response = await fetch(`${config.baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content: '你是资深求职教练和技术面试官，只输出 JSON，不要补充多余说明。',
        },
        {
          role: 'user',
          content: buildPrompt(task, body),
        },
      ],
      response_format: {
        type: 'json_object',
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`AI 接口调用失败：${errorText}`)
  }

  const payload = await response.json()
  const content = payload.choices?.[0]?.message?.content || '{}'
  return parseJsonFromContent(content)
}

function getMockResult(task, body) {
  switch (task) {
    case 'jd-analysis':
      return createJdAnalysis(body.jdText)
    case 'resume-match':
      return createResumeMatch(body.jdText, body.resumeText)
    case 'project-rewrite':
      return createProjectRewrite(body.projectText, body.targetRole, body.highlightSkills)
    case 'interview':
      return createInterviewQuestions(body.jdText, body.resumeText, body.focusArea)
    case 'answer-score':
      return createAnswerScore(body.question, body.answer, body.role)
    default:
      throw new Error('暂不支持的任务类型')
  }
}

async function runAiTask(task, body) {
  const mode = getMode()
  if (mode === 'mock') {
    return {
      mode,
      data: getMockResult(task, body),
    }
  }

  try {
    return {
      mode,
      data: await callLiveModel(task, body),
    }
  } catch (error) {
    return {
      mode: 'mock',
      data: getMockResult(task, body),
      fallbackReason: error instanceof Error ? error.message : 'AI 调用失败，已降级为 Mock 模式',
    }
  }
}

module.exports = {
  getHealthPayload,
  runAiTask,
}
