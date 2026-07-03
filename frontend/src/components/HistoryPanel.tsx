import type { HistoryItem } from '../types'

interface HistoryPanelProps {
  history: HistoryItem[]
  compact?: boolean
  onClear?: () => void
  onViewAll?: () => void
  onSelect?: (id: string) => void
  selectedId?: string
}

export function HistoryPanel({
  history,
  compact = false,
  onClear,
  onViewAll,
  onSelect,
  selectedId,
}: HistoryPanelProps) {
  return (
    <section className={`panel history-panel ${compact ? 'compact-history-panel' : 'full-history-panel'}`}>
      <div className="panel-header">
        <h3>{compact ? '最近记录' : '历史结果'}</h3>
        {compact ? (
          <button type="button" className="ghost-button" onClick={onViewAll}>
            查看全部
          </button>
        ) : (
          <button type="button" className="ghost-button" onClick={onClear}>
            清空历史
          </button>
        )}
      </div>

      <div className={compact ? 'history-scroll-area' : ''}>
        {history.length === 0 ? (
          <div className="empty-state">
            {compact ? '暂无记录，提交任一功能后会自动落盘保存。' : '还没有历史记录，先执行一次分析或改写。'}
          </div>
        ) : (
          <div className={`history-list ${compact ? '' : 'full'}`}>
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`history-item history-item-button ${compact ? 'compact' : ''} ${
                  selectedId === item.id ? 'selected' : ''
                }`}
                onClick={() => onSelect?.(item.id)}
              >
                <div className="history-type">{item.type}</div>
                <h4>{item.title}</h4>
                <p>{item.summary}</p>
                <time>{new Date(item.createdAt).toLocaleString()}</time>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
