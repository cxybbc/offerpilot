import { OverviewPanel } from './OverviewPanel'
import type { ModuleKey, NavItem, WorkspaceFormState } from '../types'

interface FormIntroProps {
  eyebrow: string
  title: string
}

function FormIntro({ eyebrow, title }: FormIntroProps) {
  return (
    <div className="form-intro">
      <div className="eyebrow">{eyebrow}</div>
      <h3>{title}</h3>
    </div>
  )
}

interface WorkspacePanelProps {
  activeModule: ModuleKey
  formState: WorkspaceFormState
  navItems: NavItem[]
  onSubmitJd: () => void
  onSubmitResumeMatch: () => void
  onSubmitProjectRewrite: () => void
  onSubmitInterview: () => void
  onSubmitAnswerScore: () => void
  onSelectModule: (key: ModuleKey) => void
  onUpdateField: <K extends keyof WorkspaceFormState>(field: K, value: WorkspaceFormState[K]) => void
}

export function WorkspacePanel({
  activeModule,
  formState,
  navItems,
  onSubmitJd,
  onSubmitResumeMatch,
  onSubmitProjectRewrite,
  onSubmitInterview,
  onSubmitAnswerScore,
  onSelectModule,
  onUpdateField,
}: WorkspacePanelProps) {
  switch (activeModule) {
    case 'overview':
      return <OverviewPanel navItems={navItems} onSelect={onSelectModule} />
    case 'jd-analysis':
      return (
        <form
          className="panel form-panel"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmitJd()
          }}
        >
          <FormIntro
            eyebrow="JD Analysis"
            title="把岗位描述拆成可执行的求职信息"
          />
          <label>
            <span>岗位描述</span>
            <textarea
              value={formState.jdText}
              onChange={(event) => onUpdateField('jdText', event.target.value)}
              rows={11}
              placeholder="粘贴岗位 JD，例如职责、任职要求、加分项和业务背景。"
            />
          </label>
          <button type="submit">生成结构化 JD 分析</button>
        </form>
      )
    case 'resume-match':
      return (
        <form
          className="panel form-panel"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmitResumeMatch()
          }}
        >
          <FormIntro
            eyebrow="Resume Match"
            title="评估简历和岗位之间的匹配度"
          />
          <label>
            <span>岗位描述</span>
            <textarea
              value={formState.jdText}
              onChange={(event) => onUpdateField('jdText', event.target.value)}
              rows={8}
              placeholder="输入或粘贴岗位描述。"
            />
          </label>
          <label>
            <span>简历内容</span>
            <textarea
              value={formState.resumeText}
              onChange={(event) => onUpdateField('resumeText', event.target.value)}
              rows={10}
              placeholder="粘贴你的简历内容，建议包含技能、项目经历和工作经历。"
            />
          </label>
          <button type="submit">开始生成匹配分析</button>
        </form>
      )
    case 'project-rewrite':
      return (
        <form
          className="panel form-panel"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmitProjectRewrite()
          }}
        >
          <FormIntro
            eyebrow="Project Rewrite"
            title="把项目描述改写成更接近招聘语言的表达"
          />
          <label>
            <span>项目原始描述</span>
            <textarea
              value={formState.projectText}
              onChange={(event) => onUpdateField('projectText', event.target.value)}
              rows={10}
              placeholder="输入你已有的项目描述、职责说明或技术实现。"
            />
          </label>
          <div className="inline-fields">
            <label>
              <span>目标岗位</span>
              <input
                value={formState.targetRole}
                onChange={(event) => onUpdateField('targetRole', event.target.value)}
                placeholder="例如：AI 应用前端工程师"
              />
            </label>
            <label>
              <span>希望突出技能</span>
              <input
                value={formState.highlightSkills}
                onChange={(event) => onUpdateField('highlightSkills', event.target.value)}
                placeholder="例如：React, TypeScript, 性能优化"
              />
            </label>
          </div>
          <button type="submit">生成项目改写版本</button>
        </form>
      )
    case 'interview':
      return (
        <form
          className="panel form-panel"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmitInterview()
          }}
        >
          <FormIntro
            eyebrow="Mock Interview"
            title="围绕岗位和简历生成更贴近真实场景的问题"
          />
          <label>
            <span>岗位描述</span>
            <textarea
              value={formState.jdText}
              onChange={(event) => onUpdateField('jdText', event.target.value)}
              rows={7}
              placeholder="输入岗位描述，帮助系统判断面试重点。"
            />
          </label>
          <label>
            <span>简历内容</span>
            <textarea
              value={formState.resumeText}
              onChange={(event) => onUpdateField('resumeText', event.target.value)}
              rows={8}
              placeholder="输入简历内容，让问题更贴近你的真实经历。"
            />
          </label>
          <label>
            <span>重点追问方向</span>
            <input
              value={formState.focusArea}
              onChange={(event) => onUpdateField('focusArea', event.target.value)}
              placeholder="例如：React 工程化、性能优化、项目推进"
            />
          </label>
          <button type="submit">生成模拟面试问题</button>
        </form>
      )
    case 'answer-score':
      return (
        <form
          className="panel form-panel"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmitAnswerScore()
          }}
        >
          <FormIntro
            eyebrow="Answer Score"
            title="对回答进行结构化评分和反馈"
          />
          <label>
            <span>面试问题</span>
            <textarea
              value={formState.question}
              onChange={(event) => onUpdateField('question', event.target.value)}
              rows={5}
              placeholder="输入面试问题。"
            />
          </label>
          <label>
            <span>我的回答</span>
            <textarea
              value={formState.answer}
              onChange={(event) => onUpdateField('answer', event.target.value)}
              rows={9}
              placeholder="输入你的回答内容，用于打分和优化建议生成。"
            />
          </label>
          <button type="submit">开始评分与优化</button>
        </form>
      )
    default:
      return null
  }
}
