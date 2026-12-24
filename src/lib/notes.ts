import backstageDocs from '../data/backstage-docs.json'
import data from '../data/notes.json'

export interface Question {
  id: string
  topic: string
  q: string
  code?: string
  options: string[]
  answer: number
  explain: string
  source?: string
}
export interface Lab {
  id: string
  title: string
  topic: string
  time: string
  goal: string
  steps: { title: string; desc?: string; code?: { lang: string; src: string }; expect?: string }[]
  mustKnow: string[]
  breakIt?: { do: string; symptom: string; fix: string }[]
  traps?: { wrong: string; right: string; why?: string }[]
  sources?: string[]
}
export interface Domain {
  id: string
  title: string
  weight: number
  topics: {
    id: string
    name: string
    nameKo: string
    notes: string[]
    code?: { label: string; lang: string; src: string }[]
    pitfalls?: string[]
  }[]
  questions: Question[]
  docs: { title: string; url: string }[]
  resources: { title: string; url: string; kind: string; topic: string; why: string }[]
  labs: Lab[]
}

export const NOTES_TITLE = '개발자 포털 학습 노트'
export const domains = data as Domain[]
export const allLabs = domains.flatMap((d) => d.labs)
export const questionCount = domains.reduce((n, d) => n + d.questions.length, 0)

const koPaths = backstageDocs as Record<string, string>

/** backstage.io 문서 주소에 대응하는 한국어 문서 주소. 번역이 없으면 undefined. */
export function koreanDoc(url: string): string | undefined {
  const u = new URL(url)
  if (u.hostname !== 'backstage.io' || !u.pathname.startsWith('/docs')) return undefined
  const path = u.pathname.replace(/\/$/, '')
  const site = koPaths[path] ?? koPaths[path.replace(/\/index$/, '')]
  return site && `https://jangh-lee.github.io/backstage-docs-ko${site}`
}

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => escapes[c]!)

/** 백틱 코드만 <code>로 바꾸고 나머지는 이스케이프한다. */
export const inline = (s: string) => escape(s).replace(/`([^`]+)`/g, '<code>$1</code>')
