import type { ModuleKey, NavItem } from '../types'

interface OverviewPanelProps {
  navItems: NavItem[]
  onSelect: (key: ModuleKey) => void
}

export function OverviewPanel({ navItems, onSelect }: OverviewPanelProps) {
  const featureItems = navItems.filter((item) => item.key !== 'overview')

  return (
    <section className="panel overview-panel">
      <div className="overview-copy">
        <div className="eyebrow">OfferPilot</div>
        <h2>选择一个模块开始</h2>
        <p>围绕求职分析、改写和训练展开。</p>
      </div>
      <div className="overview-module-grid">
        {featureItems.map((item) => (
          <button key={item.key} type="button" className="overview-module-card" onClick={() => onSelect(item.key)}>
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
