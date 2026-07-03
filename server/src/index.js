const path = require('path')
const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const { getHealthPayload, runAiTask } = require('./lib/aiClient')
const { clearHistory, getHistoryItem, readHistory, saveHistoryItem } = require('./lib/storage')

dotenv.config({ path: path.resolve(__dirname, '../.env') })
dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: false })

const app = express()
const port = Number(process.env.SERVER_PORT || 3000)
const taskMap = {
  'JD 分析': 'jd-analysis',
  '简历匹配': 'resume-match',
  '项目改写': 'project-rewrite',
  '模拟面试': 'interview',
  '回答评分': 'answer-score',
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || /^http:\/\/localhost:\d+$/.test(origin)) {
        callback(null, true)
        return
      }
      callback(new Error('CORS blocked'))
    },
  }),
)
app.use(express.json({ limit: '1mb' }))

function validateRequiredFields(fields, body) {
  const missing = fields.filter((field) => !String(body[field] || '').trim())
  if (missing.length > 0) {
    return `缺少必填字段：${missing.join('、')}`
  }
  return ''
}

function buildHistoryItem(type, payload) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    type,
    title: payload.title,
    summary: payload.description,
    createdAt: new Date().toISOString(),
    payload,
  }
}

function sendSse(response, event, payload) {
  response.write(`event: ${event}\n`)
  response.write(`data: ${JSON.stringify(payload)}\n\n`)
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

async function handleAiRequest({ type, requiredFields, body }) {
  const validationError = validateRequiredFields(requiredFields, body)
  if (validationError) {
    return {
      statusCode: 400,
      payload: {
        success: false,
        message: validationError,
      },
    }
  }

  const result = await runAiTask(taskMap[type], body)
  const historyItem = buildHistoryItem(type, result.data)
  await saveHistoryItem(historyItem)

  return {
    statusCode: 200,
    payload: {
      success: true,
      mode: result.mode,
      message: result.fallbackReason || `${type}完成`,
      data: result.data,
      historyItem,
    },
  }
}

async function handleAiStreamRequest({ response, type, requiredFields, body }) {
  const validationError = validateRequiredFields(requiredFields, body)
  if (validationError) {
    response.status(400).json({
      success: false,
      message: validationError,
    })
    return
  }

  response.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  })

  if (typeof response.flushHeaders === 'function') {
    response.flushHeaders()
  }

  try {
    const inputMessageMap = {
      'JD 分析': '已接收岗位描述，准备建立流式分析任务。',
      '简历匹配': '已接收岗位描述和简历内容，准备建立流式匹配任务。',
      '项目改写': '已接收项目经历和目标岗位，准备建立流式改写任务。',
      '模拟面试': '已接收岗位信息和简历内容，准备建立流式生成任务。',
      '回答评分': '已接收问题和回答内容，准备建立流式评分任务。',
    }

    sendSse(response, 'status', {
      step: '输入校验',
      message: inputMessageMap[type],
    })

    await wait(120)

    sendSse(response, 'status', {
      step: '模型请求',
      message: '正在向 AI 服务请求结构化分析结果。',
    })

    const result = await runAiTask(taskMap[type], body)

    sendSse(response, 'status', {
      step: '结果解析',
      message: '已收到模型响应，正在拆分为可展示的结构化模块。',
      mode: result.mode,
    })

    await wait(120)

    sendSse(response, 'meta', {
      title: result.data.title,
      description: result.data.description,
      score: result.data.score,
      mode: result.mode,
    })

    for (const section of result.data.sections) {
      sendSse(response, 'section', section)
      await wait(180)
    }

    const historyItem = buildHistoryItem(type, result.data)
    await saveHistoryItem(historyItem)

    sendSse(response, 'status', {
      step: '历史落盘',
      message: '分析结果已写入本地历史记录，可在历史模块回看。',
      mode: result.mode,
    })

    sendSse(response, 'complete', {
      success: true,
      mode: result.mode,
      message: result.fallbackReason || `${type}完成`,
      data: result.data,
      historyItem,
    })

    sendSse(response, 'done', {
      ok: true,
    })
    response.end()
  } catch (error) {
    sendSse(response, 'error', {
      message: error instanceof Error ? error.message : '流式分析失败',
    })
    response.end()
  }
}

app.get('/api/health', (_request, response) => {
  response.json(getHealthPayload())
})

app.get('/api/history', async (_request, response, next) => {
  try {
    const items = await readHistory()
    response.json({ items })
  } catch (error) {
    next(error)
  }
})

app.get('/api/history/:id', async (request, response, next) => {
  try {
    const item = await getHistoryItem(request.params.id)
    if (!item) {
      response.status(404).json({
        success: false,
        message: '历史记录不存在',
      })
      return
    }

    response.json({ item })
  } catch (error) {
    next(error)
  }
})

app.delete('/api/history', async (_request, response, next) => {
  try {
    await clearHistory()
    response.json({ cleared: true })
  } catch (error) {
    next(error)
  }
})

app.post('/api/analyze/jd', async (request, response, next) => {
  try {
    const result = await handleAiRequest({
      type: 'JD 分析',
      requiredFields: ['jdText'],
      body: request.body,
    })
    response.status(result.statusCode).json(result.payload)
  } catch (error) {
    next(error)
  }
})

app.post('/api/stream/analyze/jd', async (request, response) => {
  await handleAiStreamRequest({
    response,
    type: 'JD 分析',
    requiredFields: ['jdText'],
    body: request.body,
  })
})

app.post('/api/stream/resume-match', async (request, response) => {
  await handleAiStreamRequest({
    response,
    type: '简历匹配',
    requiredFields: ['jdText', 'resumeText'],
    body: request.body,
  })
})

app.post('/api/analyze/resume-match', async (request, response, next) => {
  try {
    const result = await handleAiRequest({
      type: '简历匹配',
      requiredFields: ['jdText', 'resumeText'],
      body: request.body,
    })
    response.status(result.statusCode).json(result.payload)
  } catch (error) {
    next(error)
  }
})

app.post('/api/optimize/project-rewrite', async (request, response, next) => {
  try {
    const result = await handleAiRequest({
      type: '项目改写',
      requiredFields: ['projectText', 'targetRole'],
      body: request.body,
    })
    response.status(result.statusCode).json(result.payload)
  } catch (error) {
    next(error)
  }
})

app.post('/api/stream/project-rewrite', async (request, response) => {
  await handleAiStreamRequest({
    response,
    type: '项目改写',
    requiredFields: ['projectText', 'targetRole'],
    body: request.body,
  })
})

app.post('/api/interview/questions', async (request, response, next) => {
  try {
    const result = await handleAiRequest({
      type: '模拟面试',
      requiredFields: ['jdText', 'resumeText'],
      body: request.body,
    })
    response.status(result.statusCode).json(result.payload)
  } catch (error) {
    next(error)
  }
})

app.post('/api/stream/interview', async (request, response) => {
  await handleAiStreamRequest({
    response,
    type: '模拟面试',
    requiredFields: ['jdText', 'resumeText'],
    body: request.body,
  })
})

app.post('/api/interview/score', async (request, response, next) => {
  try {
    const result = await handleAiRequest({
      type: '回答评分',
      requiredFields: ['question', 'answer', 'role'],
      body: request.body,
    })
    response.status(result.statusCode).json(result.payload)
  } catch (error) {
    next(error)
  }
})

app.post('/api/stream/answer-score', async (request, response) => {
  await handleAiStreamRequest({
    response,
    type: '回答评分',
    requiredFields: ['question', 'answer', 'role'],
    body: request.body,
  })
})

app.use((error, _request, response, _next) => {
  response.status(500).json({
    success: false,
    message: error instanceof Error ? error.message : '服务异常',
  })
})

app.listen(port, () => {
  console.log(`OfferPilot server listening on http://localhost:${port}`)
})
