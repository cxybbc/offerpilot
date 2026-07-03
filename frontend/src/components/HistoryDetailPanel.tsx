import type { HistoryItem } from '../types'

interface HistoryDetailPanelProps {
  item: HistoryItem | null
}

export function HistoryDetailPanel({ item }: HistoryDetailPanelProps) {
  if (!item) {
    return <div className="empty-state">选择一条历史记录后，这里会展示完整详情。</div>
  }

  return (
    <section className="panel result-panel history-detail-panel">
      <div className="panel-header">
        <div>
          <div className="history-type">{item.type}</div>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
        </div>
        {typeof item.payload.score === 'number' ? (
          <span className="score-badge">{item.payload.score}</span>
        ) : null}
      </div>

      <div className="result-scroll-area">
        <div className="detail-meta-grid">
          <div className="detail-meta-item">
            <span>记录 ID</span>
            <strong>{item.id}</strong>
          </div>
          <div className="detail-meta-item">
            <span>创建时间</span>
            <strong>{new Date(item.createdAt).toLocaleString()}</strong>
          </div>
        </div>

        <div className="result-sections">
          {item.payload.sections.map((section) => (
            <article key={section.title} className="result-section">
              <h4>{section.title}</h4>
              <ul>
                {section.items.map((content) => (
                  <li key={content}>{content}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
