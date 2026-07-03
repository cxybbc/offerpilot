import type { ResultState, StreamStatusMessage } from '../types'

interface ResultPanelProps {
  isStreaming: boolean
  result: ResultState | null
  streamMessages: StreamStatusMessage[]
}

export function ResultPanel({ isStreaming, result, streamMessages }: ResultPanelProps) {
  if (!result) {
    return (
      <div className="empty-state">
        提交内容后，这里会显示结构化结果。
      </div>
    )
  }

  return (
    <section className="panel result-panel">
      <div className="panel-header">
        <div>
          <h3>{result.title}</h3>
          <p>{result.description}</p>
        </div>
        {typeof result.score === 'number' ? <span className="score-badge">{result.score}</span> : null}
      </div>

      <div className="result-scroll-area">
        {streamMessages.length > 0 ? (
          <section className="stream-status-panel">
            <div className="stream-status-header">
              <h4>{isStreaming ? '流式生成中' : '最近一次流式过程'}</h4>
              <span className={`stream-indicator ${isStreaming ? 'active' : ''}`}>
                {isStreaming ? 'Streaming' : 'Completed'}
              </span>
            </div>
            <div className="stream-status-list">
              {streamMessages.map((item) => (
                <div key={item.id} className="stream-status-item">
                  <strong>{item.step}</strong>
                  <span>{item.message}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="result-sections">
          {result.sections.map((section, index) => (
            <article key={section.title} className="result-section">
              <div className="result-section-head">
                <span className="result-step">{String(index + 1).padStart(2, '0')}</span>
                <h4>{section.title}</h4>
              </div>
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
