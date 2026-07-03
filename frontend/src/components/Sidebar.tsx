import type { ModuleKey, NavItem } from '../types'

interface SidebarProps {
  activeModule: ModuleKey
  apiMode: 'mock' | 'live'
  navItems: NavItem[]
  onSelect: (key: ModuleKey) => void
}

export function Sidebar({ activeModule, apiMode, navItems, onSelect }: SidebarProps) {
  const moduleItems = navItems.filter((item) => item.key !== 'overview')

  return (
    <aside className="sidebar">
      <button type="button" className="sidebar-home" onClick={() => onSelect('overview')}>
        <div className="brand-block">
          <div className="brand-kicker">OfferPilot</div>
          <h1>AI 求职工作台</h1>
        </div>
      </button>
      <nav className="nav-list" aria-label="主导航">
        {moduleItems.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`nav-item ${activeModule === item.key ? 'active' : ''}`}
            onClick={() => onSelect(item.key)}
          >
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className={`mode-badge ${apiMode}`}>{apiMode === 'live' ? 'Live' : 'Mock'}</span>
      </div>
    </aside>
  )
}
