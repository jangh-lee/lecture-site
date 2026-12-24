import backstageDocs from '../data/backstage-docs.json'
import { docSites } from '../data/docs'
import kyverno from '../data/kyverno-questions.json'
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

export const NOTES_TITLE = 'Backstage'
const koDocs = backstageDocs as unknown as Record<string, [path: string, title: string]>
export const domains = data as Domain[]
export const allLabs = domains.flatMap((d) => d.labs)

export interface QuizSet {
  id: string
  title: string
  questions: Question[]
}
/** 근거를 한국어 문서 주소로 바꾸고 주제를 이름으로 바꾼 문항 묶음 */
export const quizSets: Record<'backstage' | 'kyverno', QuizSet[]> = {
  backstage: domains.map((d) => ({
    id: d.id,
    title: d.title,
    questions: d.questions.map((q) => ({
      ...q,
      topic: d.topics.find((t) => t.id === q.topic)?.nameKo ?? d.title,
      source: q.source && koreanDoc(q.source)?.url,
    })),
  })),
  kyverno: kyverno.map((d) => ({
    ...d,
    questions: d.questions.map(({ quote: _, ...q }) => ({ ...q, source: docSites[1].url + q.source })),
  })),
}
export type Product = keyof typeof quizSets
export const countOf = (product: Product) => quizSets[product].reduce((n, d) => n + d.questions.length, 0)


/** 근거 주소에 대응하는 한국어 문서. 번역이 없으면 undefined. */
export function koreanDoc(url: string): { url: string; title: string } | undefined {
  const u = new URL(url)
  if (u.hostname !== 'backstage.io') return undefined
  const path = u.pathname.replace(/\/$/, '')
  const doc = koDocs[path] ?? koDocs[path.replace(/\/index$/, '')]
  return doc && { url: docSites[0].url + doc[0], title: doc[1] }
}

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => escapes[c]!)

/** 백틱 코드만 <code>로 바꾸고 나머지는 이스케이프한다. */
export const inline = (s: string) => escape(s).replace(/`([^`]+)`/g, '<code>$1</code>')
