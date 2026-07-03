import { useEffect, useState } from 'react'
import './App.css'
import {
  clearHistory,
  getHealth,
  getHistory,
  getHistoryDetail,
  streamAnalyzeJd,
  streamAnalyzeResumeMatch,
  streamGenerateInterviewQuestions,
  streamRewriteProject,
  streamScoreAnswer,
} from './lib/api'
import { HistoryPanel } from './components/HistoryPanel'
import { HistoryDetailPanel } from './components/HistoryDetailPanel'
import { PageHeader } from './components/PageHeader'
import { ResultPanel } from './components/ResultPanel'
import { Sidebar } from './components/Sidebar'
import { WorkspacePanel } from './components/WorkspacePanel'
import { defaultFormState, navItems, pageMeta } from './constants/workspace'
import type {
  ApiResponse,
  HistoryItem,
  ModuleKey,
  ResultState,
  StreamStatusMessage,
  WorkspaceFormState,
} from './types'

const streamTaskMeta: Record<
  Exclude<ModuleKey, 'overview' | 'history'>,
  {
    loadingLabel: string
    initialTitle: string
    initialDescription: string
    fallbackTitle: string
  }
> = {
  'jd-analysis': {
    loadingLabel: '正在流式分析 JD...',
    initialTitle: 'JD 分析准备中',
    initialDescription: '正在建立流式连接并等待模型响应。',
    fallbackTitle: 'JD 分析结果',
  },
  'resume-match': {
    loadingLabel: '正在流式分析简历匹配度...',
    initialTitle: '简历匹配准备中',
    initialDescription: '正在建立流式连接并等待匹配结果。',
    fallbackTitle: '简历匹配结果',
  },
  'project-rewrite': {
    loadingLabel: '正在流式改写项目经历...',
    initialTitle: '项目改写准备中',
    initialDescription: '正在建立流式连接并等待改写结果。',
    fallbackTitle: '项目改写结果',
  },
  interview: {
    loadingLabel: '正在流式生成模拟面试题...',
    initialTitle: '模拟面试准备中',
    initialDescription: '正在建立流式连接并等待问题生成。',
    fallbackTitle: '模拟面试结果',
  },
  'answer-score': {
    loadingLabel: '正在流式评分回答...',
    initialTitle: '回答评分准备中',
    initialDescription: '正在建立流式连接并等待评分结果。',
    fallbackTitle: '回答评分结果',
  },
}

function App() {
  const [activeModule, setActiveModule] = useState<ModuleKey>('overview')
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loadingLabel, setLoadingLabel] = useState('')
  const [error, setError] = useState('')
  const [apiMode, setApiMode] = useState<'mock' | 'live'>('mock')
  const [result, setResult] = useState<ResultState | null>(null)
  const [formState, setFormState] = useState<WorkspaceFormState>(defaultFormState)
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamMessages, setStreamMessages] = useState<StreamStatusMessage[]>([])
  const [selectedHistory, setSelectedHistory] = useState<HistoryItem | null>(null)

  useEffect(() => {
    void bootstrap()
  }, [])

  async function bootstrap() {
    try {
      setError('')
      const [healthPayload, historyPayload] = await Promise.all([getHealth(), getHistory()])
      setApiMode(healthPayload.mode)
      setHistory(historyPayload.items)
      setSelectedHistory(historyPayload.items[0] ?? null)
    } catch (bootstrapError) {
      setError(bootstrapError instanceof Error ? bootstrapError.message : '初始化失败')
    }
  }

  async function refreshHistory() {
    const historyPayload = await getHistory()
    setHistory(historyPayload.items)
    setSelectedHistory((current) => {
      if (!current) {
        return historyPayload.items[0] ?? null
      }

      return historyPayload.items.find((item) => item.id === current.id) ?? historyPayload.items[0] ?? null
    })
  }

  function updateField<K extends keyof WorkspaceFormState>(field: K, value: WorkspaceFormState[K]) {
    setFormState((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function appendStreamMessage(step: string, message: string) {
    setStreamMessages((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        step,
        message,
      },
    ])
  }

  async function handleStreamAction(
    module: Exclude<ModuleKey, 'overview' | 'history'>,
    action: (
      handlers: Parameters<typeof streamAnalyzeJd>[1],
    ) => Promise<void>,
  ) {
    let completePayload: ApiResponse<ResultState> | undefined
    const meta = streamTaskMeta[module]

    try {
      setLoadingLabel(meta.loadingLabel)
      setError('')
      setIsStreaming(true)
      setStreamMessages([])
      setResult({
        title: meta.initialTitle,
        description: meta.initialDescription,
        sections: [],
      })

      await action(
        {
          onStatus: (payload) => {
            appendStreamMessage(payload.step, payload.message)
            if (payload.mode) {
              setApiMode(payload.mode)
            }
          },
          onMeta: (payload) => {
            setResult((current) => ({
              title: payload.title,
              description: payload.description,
              score: payload.score,
              sections: current?.sections ?? [],
            }))
            if (payload.mode) {
              setApiMode(payload.mode)
            }
          },
          onSection: (payload) => {
            setResult((current) => ({
              title: current?.title || meta.fallbackTitle,
              description: current?.description || '已开始接收结构化结果。',
              score: current?.score,
              sections: [...(current?.sections ?? []), payload],
            }))
          },
          onComplete: (payload) => {
            completePayload = payload
          },
        },
      )

      if (completePayload) {
        setResult(completePayload.data)
        setApiMode(completePayload.mode ?? 'mock')
        await refreshHistory()
      }
    } catch (streamError) {
      setError(streamError instanceof Error ? streamError.message : '流式分析失败')
    } finally {
      setIsStreaming(false)
      setLoadingLabel('')
    }
  }

  async function handleClearHistory() {
    try {
      setError('')
      setLoadingLabel('正在清空历史记录...')
      await clearHistory()
      setHistory([])
      setSelectedHistory(null)
      if (activeModule === 'history') {
        setResult(null)
      }
    } catch (clearError) {
      setError(clearError instanceof Error ? clearError.message : '清空失败')
    } finally {
      setLoadingLabel('')
    }
  }

  async function handleSelectHistory(id: string) {
    try {
      setError('')
      setLoadingLabel('正在加载历史详情...')
      const payload = await getHistoryDetail(id)
      setSelectedHistory(payload.item)
      setActiveModule('history')
    } catch (historyError) {
      setError(historyError instanceof Error ? historyError.message : '历史详情加载失败')
    } finally {
      setLoadingLabel('')
    }
  }

  return (
    <div className="app-shell">
      <Sidebar activeModule={activeModule} apiMode={apiMode} navItems={navItems} onSelect={setActiveModule} />

      <main className="main-content">
        {activeModule === 'overview' ? null : (
          <PageHeader
            title={pageMeta[activeModule].title}
            description={pageMeta[activeModule].description}
            loadingLabel={loadingLabel}
          />
        )}

        {error ? <div className="error-banner">{error}</div> : null}

        <section className={`workspace-grid ${activeModule === 'overview' ? 'overview-layout' : ''}`}>
          <div className="workspace-primary">
            {activeModule === 'history' ? (
              <HistoryPanel
                history={history}
                selectedId={selectedHistory?.id}
                onClear={() => void handleClearHistory()}
                onSelect={(id) => void handleSelectHistory(id)}
              />
            ) : (
              <WorkspacePanel
                activeModule={activeModule}
                formState={formState}
                navItems={navItems}
                onSubmitJd={() =>
                  void handleStreamAction('jd-analysis', (handlers) =>
                    streamAnalyzeJd(
                      {
                        jdText: formState.jdText,
                      },
                      handlers,
                    ),
                  )
                }
                onSubmitResumeMatch={() =>
                  void handleStreamAction('resume-match', (handlers) =>
                    streamAnalyzeResumeMatch(
                      {
                        jdText: formState.jdText,
                        resumeText: formState.resumeText,
                      },
                      handlers,
                    ),
                  )
                }
                onSubmitProjectRewrite={() =>
                  void handleStreamAction('project-rewrite', (handlers) =>
                    streamRewriteProject(
                      {
                        projectText: formState.projectText,
                        targetRole: formState.targetRole,
                        highlightSkills: formState.highlightSkills,
                      },
                      handlers,
                    ),
                  )
                }
                onSubmitInterview={() =>
                  void handleStreamAction('interview', (handlers) =>
                    streamGenerateInterviewQuestions(
                      {
                        jdText: formState.jdText,
                        resumeText: formState.resumeText,
                        focusArea: formState.focusArea,
                      },
                      handlers,
                    ),
                  )
                }
                onSubmitAnswerScore={() =>
                  void handleStreamAction('answer-score', (handlers) =>
                    streamScoreAnswer(
                      {
                        question: formState.question,
                        answer: formState.answer,
                        role: formState.targetRole,
                      },
                      handlers,
                    ),
                  )
                }
                onSelectModule={setActiveModule}
                onUpdateField={updateField}
              />
            )}
          </div>
          {activeModule === 'overview' ? null : activeModule === 'history' ? (
            <div className="workspace-secondary">
              <HistoryDetailPanel item={selectedHistory} />
            </div>
          ) : (
            <div className="workspace-secondary">
              <ResultPanel isStreaming={isStreaming} result={result} streamMessages={streamMessages} />
              <HistoryPanel
                history={history.slice(0, 4)}
                compact
                selectedId={selectedHistory?.id}
                onViewAll={() => setActiveModule('history')}
                onSelect={(id) => void handleSelectHistory(id)}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
