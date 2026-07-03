const COMMON_SKILLS = [
  'React',
  'TypeScript',
  'Node.js',
  'Express',
  'LLM',
  'Prompt',
  'SSE',
  '性能优化',
  '组件化',
  '工程化',
  '中后台',
  'AI 应用',
]

function extractKeywords(text = '') {
  const matched = COMMON_SKILLS.filter((skill) => text.toLowerCase().includes(skill.toLowerCase()))
  return matched.length > 0 ? matched : ['前端工程化', '接口联调', '结构化表达']
}

function buildSections(sections) {
  return sections.map((section) => ({
    title: section.title,
    items: section.items.filter(Boolean),
  }))
}

function createJdAnalysis(jdText) {
  const keywords = extractKeywords(jdText)
  return {
    title: 'JD 结构化分析结果',
    description: '已基于岗位描述提取核心技能要求、加分项与求职风险提示。',
    sections: buildSections([
      {
        title: '岗位关键词',
        items: keywords,
      },
      {
        title: '核心能力要求',
        items: [
          '需要具备组件化开发与复杂业务页面落地能力',
          '需要独立完成接口对接、状态管理和异常处理',
          '更偏向有 AI 接入意识的前端工程师',
        ],
      },
      {
        title: '加分项',
        items: ['有 DeepSeek / OpenAI 等模型接入经验', '熟悉流式输出、Prompt 设计或知识库能力'],
      },
      {
        title: '风险提示',
        items: ['如果简历里只有工具使用，没有业务落地，会削弱说服力', '需要准备 React 与 Node.js 的实际项目证明'],
      },
    ]),
  }
}

function createResumeMatch(jdText, resumeText) {
  const jdSkills = extractKeywords(jdText)
  const resumeSkills = extractKeywords(resumeText)
  const overlap = jdSkills.filter((skill) => resumeSkills.includes(skill))
  const score = Math.min(92, 52 + overlap.length * 8)

  return {
    title: '简历匹配分析结果',
    description: '已对照 JD 检查你的现有经历，并给出优先补足方向。',
    score,
    sections: buildSections([
      {
        title: '匹配亮点',
        items: overlap.length > 0 ? overlap.map((skill) => `已有相关能力：${skill}`) : ['具备前端主线经验，迁移到 React 成本较低'],
      },
      {
        title: '缺失项',
        items: ['需要更明确的 React 项目案例', '需要补充 Node.js 或 AI 接入的实战描述', '建议增加结构化结果展示与 Prompt 设计表述'],
      },
      {
        title: '优化建议',
        items: ['在项目经验中突出“问题 -> 方案 -> 结果”', '用一个 AI 项目承接 React、Node.js 和大模型接入能力', '准备可演示的本地项目作为面试支撑'],
      },
    ]),
  }
}

function createProjectRewrite(projectText, targetRole, highlightSkills) {
  return {
    title: '项目经历改写结果',
    description: `已按 ${targetRole || '目标岗位'} 的招聘表达方式进行重构。`,
    sections: buildSections([
      {
        title: '简历版表达',
        items: [
          `主导核心业务模块建设，围绕 ${highlightSkills || '前端工程化能力'} 进行方案设计与交付，提升项目可维护性与可扩展性。`,
          '抽象通用组件与请求逻辑，降低重复开发成本，支撑复杂中后台场景快速迭代。',
          '联动产品与后端梳理业务流程，完成从需求拆解到上线验证的闭环推进。',
        ],
      },
      {
        title: '面试版表达',
        items: [
          `项目背景：${projectText.slice(0, 60) || '负责核心系统从 0 到 1 建设'}...`,
          '技术抓手：组件化封装、状态拆分、接口抽象、性能治理。',
          '结果导向：强调你在方案权衡和跨角色协作中的主导作用。',
        ],
      },
      {
        title: '补充建议',
        items: ['后续可追加具体性能数据或交付规模', '准备一版 STAR 叙事，便于面试时深入展开'],
      },
    ]),
  }
}

function createInterviewQuestions(jdText, resumeText, focusArea) {
  const keywords = extractKeywords(`${jdText} ${resumeText}`)
  return {
    title: '模拟面试题生成结果',
    description: '已结合岗位信息与候选人背景生成一轮较贴近真实面试的问题。',
    sections: buildSections([
      {
        title: '核心问题',
        items: [
          `请结合你的项目经历，说明你如何把 ${keywords[0]} 落地到真实业务中。`,
          `如果让你从 0 到 1 做一个 ${focusArea || 'AI 应用前端'} 项目，你会如何拆解模块与接口？`,
          '请举一个你处理复杂交互或性能瓶颈的例子，并说明你的判断依据。',
        ],
      },
      {
        title: '追问方向',
        items: ['技术方案权衡', '风险识别与回滚预案', '与后端或产品协作的推进方式'],
      },
    ]),
  }
}

function createAnswerScore(question, answer, role) {
  const score = Math.min(95, Math.max(60, Math.floor(answer.length / 8) + 58))
  return {
    title: '回答评分结果',
    description: `已按 ${role || '目标岗位'} 的表达标准进行结构化评分。`,
    score,
    sections: buildSections([
      {
        title: '评分维度',
        items: [
          `问题理解：${question ? '能够围绕题目展开，但可以更明确结论' : '建议先复述问题边界'}`,
          '技术深度：建议补充技术选择原因与替代方案',
          '业务价值：可以增加结果影响和协作价值描述',
        ],
      },
      {
        title: '主要问题',
        items: ['回答中技术点有了，但缺少明确结构', '结果描述偏泛，建议补充量化或效果观察', '可增加风险与权衡说明，让表达更高级'],
      },
      {
        title: '优化建议',
        items: ['按照“背景 -> 动作 -> 结果 -> 复盘”组织回答', '先说结论，再展开关键技术抓手', '准备一版 60 秒和一版 3 分钟答案'],
      },
    ]),
  }
}

module.exports = {
  createInterviewQuestions,
  createJdAnalysis,
  createProjectRewrite,
  createResumeMatch,
  createAnswerScore,
}
