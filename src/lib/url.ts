const base = import.meta.env.BASE_URL.replace(/\/$/, '')
export const href = (path: string) => base + path
/** base를 뺀 현재 경로 */
export const current = (url: URL) => url.pathname.slice(base.length) || '/'
