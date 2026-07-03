export type ModuleKey =
  | 'overview'
  | 'jd-analysis'
  | 'resume-match'
  | 'project-rewrite'
  | 'interview'
  | 'answer-score'
  | 'history'

export interface NavItem {
  key: ModuleKey
  label: string
  description: string
}

export interface HealthStatus {
  status: string
  mode: 'mock' | 'live'
  provider: string
  model: string
  timestamp: string
}

export interface HistoryItem {
  id: string
  type: string
  title: string
  summary: string
  createdAt: string
  payload: ResultState
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  mode?: 'mock' | 'live'
  data: T
  historyItem?: HistoryItem
}

export interface ResultState {
  title: string
  description: string
  sections: Array<{
    title: string
    items: string[]
  }>
  score?: number
}

export interface WorkspaceFormState {
  jdText: string
  resumeText: string
  projectText: string
  targetRole: string
  highlightSkills: string
  focusArea: string
  question: string
  answer: string
}

export interface StreamStatusMessage {
  id: string
  step: string
  message: string
}

export interface StreamMetaEvent {
  title: string
  description: string
  score?: number
  mode?: 'mock' | 'live'
}

export interface StreamSectionEvent {
  title: string
  items: string[]
}
