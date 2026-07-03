interface PageHeaderProps {
  title: string
  description: string
  loadingLabel: string
}

export function PageHeader({ title, description, loadingLabel }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        <div className="eyebrow">Workspace</div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {loadingLabel ? <span className="loading-badge">{loadingLabel}</span> : null}
    </header>
  )
}
