export interface LinkItem {
  id: string
  label: string
  url: string
  icon: 'github' | 'vk' | 'community' | 'link'
}

export interface Fact {
  label: string
  value: string
}

export interface Profile {
  name: string
  role: string
  tagline: string
  facts?: Fact[]
  links: LinkItem[]
}

export interface Skill {
  id: string
  name: string
  /** Уровень владения от 0 до 100 — используется для анимации прогресса. */
  level: number
  /** Словесная оценка уровня: эксперт, уверенно, средне, базово. */
  levelLabel?: string
  note?: string
}

export interface SkillGroup {
  id: string
  title: string
  description?: string
  skills: Skill[]
}

export interface ProjectEmbed {
  src: string
  title: string
  width: number
  height: number
}

export interface Project {
  id: string
  title: string
  description: string
  tags: string[]
  url?: string
  embed?: ProjectEmbed
}

export interface Channel {
  title: string
  description: string
  url: string
}

/** Форма документа backend/data/content.json. */
export interface SiteContent {
  profile: Profile
  skillGroups: SkillGroup[]
  projects: Project[]
  channel: Channel | null
}

export interface HealthResponse {
  status: 'ok'
  uptime: number
  timestamp: string
}