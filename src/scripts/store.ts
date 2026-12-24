export function load<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장소를 쓸 수 없는 브라우저에서는 기록 없이 동작한다.
  }
}
export type Answers = Record<string, number>
export const answersKey = (product: string) => `${product}:answers`
export const LABS = 'backstage:labs'
