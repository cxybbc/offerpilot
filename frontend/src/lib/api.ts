import type {
  ApiResponse,
  HealthStatus,
  HistoryItem,
  ResultState,
  StreamMetaEvent,
  StreamSectionEvent,
} from '../types'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  const payload = (await response.json()) as T & { message?: string }

  if (!response.ok) {
    throw new Error(payload.message || '请求失败，请稍后重试。')
  }

  return payload
}

export function getHealth() {
  return request<HealthStatus>('/api/health')
}

export function getHistory() {
  return request<{ items: HistoryItem[] }>('/api/history')
}

export function getHistoryDetail(id: string) {
  return request<{ item: HistoryItem }>(`/api/history/${id}`)
}

export function clearHistory() {
  return request<{ cleared: boolean }>('/api/history', {
    method: 'DELETE',
  })
}

export function analyzeJd(body: { jdText: string }) {
  return request<ApiResponse<ResultState>>('/api/analyze/jd', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

interface StreamAnalyzeHandlers {
  onComplete: (payload: ApiResponse<ResultState>) => void
  onMeta?: (payload: StreamMetaEvent) => void
  onSection?: (payload: StreamSectionEvent) => void
  onStatus?: (payload: { step: string; message: string; mode?: 'mock' | 'live' }) => void
}

type StreamTask =
  | 'jd-analysis'
  | 'resume-match'
  | 'project-rewrite'
  | 'interview'
  | 'answer-score'

function parseSseBlock(block: string) {
  const lines = block.split('\n').filter(Boolean)
  const eventLine = lines.find((line) => line.startsWith('event:'))
  const dataLines = lines.filter((line) => line.startsWith('data:'))
  return {
    event: eventLine ? eventLine.replace('event:', '').trim() : 'message',
    data: dataLines.map((line) => line.replace('data:', '').trim()).join('\n'),
  }
}

async function streamRequest(task: StreamTask, body: Record<string, string>, handlers: StreamAnalyzeHandlers) {
  const response = await fetch(`/api/stream/${task}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    let message = '流式请求失败，请稍后重试。'
    try {
      const payload = (await response.json()) as { message?: string }
      message = payload.message || message
    } catch {
      message = await response.text()
    }
    throw new Error(message)
  }

  if (!response.body) {
    throw new Error('当前浏览器环境不支持流式响应。')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    buffer += decoder.decode(value, { stream: !done })

    let separatorIndex = buffer.indexOf('\n\n')
    while (separatorIndex !== -1) {
      const block = buffer.slice(0, separatorIndex)
      buffer = buffer.slice(separatorIndex + 2)

      if (block.trim()) {
        const parsed = parseSseBlock(block)
        if (parsed.data) {
          const payload = JSON.parse(parsed.data)
          switch (parsed.event) {
            case 'status':
              handlers.onStatus?.(payload)
              break
            case 'meta':
              handlers.onMeta?.(payload)
              break
            case 'section':
              handlers.onSection?.(payload)
              break
            case 'complete':
              handlers.onComplete(payload)
              break
            case 'error':
              throw new Error(payload.message || '流式响应异常')
            default:
              break
          }
        }
      }

      separatorIndex = buffer.indexOf('\n\n')
    }

    if (done) {
      break
    }
  }
}

export function streamAnalyzeJd(body: { jdText: string }, handlers: StreamAnalyzeHandlers) {
  return streamRequest('jd-analysis', body, handlers)
}

export function streamAnalyzeResumeMatch(
  body: { jdText: string; resumeText: string },
  handlers: StreamAnalyzeHandlers,
) {
  return streamRequest('resume-match', body, handlers)
}

export function streamRewriteProject(
  body: { projectText: string; targetRole: string; highlightSkills: string },
  handlers: StreamAnalyzeHandlers,
) {
  return streamRequest('project-rewrite', body, handlers)
}

export function streamGenerateInterviewQuestions(
  body: { jdText: string; resumeText: string; focusArea: string },
  handlers: StreamAnalyzeHandlers,
) {
  return streamRequest('interview', body, handlers)
}

export function streamScoreAnswer(
  body: { question: string; answer: string; role: string },
  handlers: StreamAnalyzeHandlers,
) {
  return streamRequest('answer-score', body, handlers)
}

export function analyzeResumeMatch(body: { jdText: string; resumeText: string }) {
  return request<ApiResponse<ResultState>>('/api/analyze/resume-match', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function rewriteProject(body: {
  projectText: string
  targetRole: string
  highlightSkills: string
}) {
  return request<ApiResponse<ResultState>>('/api/optimize/project-rewrite', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function generateInterviewQuestions(body: {
  jdText: string
  resumeText: string
  focusArea: string
}) {
  return request<ApiResponse<ResultState>>('/api/interview/questions', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function scoreAnswer(body: {
  question: string
  answer: string
  role: string
}) {
  return request<ApiResponse<ResultState>>('/api/interview/score', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
