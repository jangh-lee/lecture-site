const root = document.documentElement
const base = document.body.dataset.base!
const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // 저장하지 못해도 현재 화면에는 적용된다.
  }
}

document.getElementById('theme')!.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  store('theme', root.dataset.theme)
})

const menu = document.getElementById('menu')!
const narrow = matchMedia('(max-width: 48rem)')
const syncMenu = () =>
  menu.setAttribute('aria-expanded', String(narrow.matches ? root.dataset.drawer === 'open' : root.dataset.sidebar !== 'closed'))
const closeDrawer = () => {
  delete root.dataset.drawer
  syncMenu()
}
menu.addEventListener('click', () => {
  if (narrow.matches) {
    if (root.dataset.drawer) return closeDrawer()
    root.dataset.drawer = 'open'
    document.querySelector<HTMLElement>('#sidebar a')?.focus()
  } else if (root.dataset.sidebar === 'closed') {
    delete root.dataset.sidebar
    store('sidebar', 'open')
  } else {
    root.dataset.sidebar = 'closed'
    store('sidebar', 'closed')
  }
  syncMenu()
})
document.querySelector('[data-close-drawer]')!.addEventListener('click', closeDrawer)
narrow.addEventListener('change', closeDrawer)
syncMenu()

const dialog = document.getElementById('search') as HTMLDialogElement
const input = dialog.querySelector('input')!
const list = dialog.querySelector('ul')!
interface Pagefind {
  debouncedSearch(q: string): Promise<{ results: { data(): Promise<{ url: string; excerpt: string; meta: { title: string } }> }[] } | null>
}
let pagefind: Promise<Pagefind> | undefined

const openSearch = () => {
  pagefind ??= import(/* @vite-ignore */ `${base}pagefind/pagefind.js`)
  pagefind.catch(() => (pagefind = undefined))
  dialog.showModal()
  input.select()
}
const message = (text: string) => {
  const li = document.createElement('li')
  const p = document.createElement('p')
  p.textContent = text
  li.append(p)
  list.replaceChildren(li)
}
document.getElementById('search-open')!.addEventListener('click', openSearch)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && root.dataset.drawer) {
    closeDrawer()
    menu.focus()
  }
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || dialog.open) return
  if ((e.target as HTMLElement).closest('input, textarea, select')) return
  e.preventDefault()
  openSearch()
})
dialog.addEventListener('click', (e) => e.target === dialog && dialog.close())
// 검색 입력칸의 Esc는 글자만 지우므로 창을 직접 닫는다.
input.addEventListener('keydown', (e) => e.key === 'Escape' && dialog.close())
input.addEventListener('input', async () => {
  const q = input.value.trim()
  if (!q) return list.replaceChildren()
  try {
    const found = await (await pagefind!).debouncedSearch(q)
    if (!found) return
    const hits = await Promise.all(found.results.slice(0, 8).map((r) => r.data()))
    if (input.value.trim() !== q) return
    if (!hits.length) return message('검색 결과가 없습니다.')
    list.replaceChildren(
      ...hits.map((hit) => {
        const li = document.createElement('li')
        const a = document.createElement('a')
        a.href = hit.url
        const title = document.createElement('div')
        title.textContent = hit.meta.title
        title.style.fontWeight = '500'
        const excerpt = document.createElement('div')
        excerpt.className = 'muted small'
        // Pagefind가 이스케이프한 발췌문에 <mark>만 넣어 준다.
        excerpt.innerHTML = hit.excerpt
        a.append(title, excerpt)
        li.append(a)
        return li
      }),
    )
  } catch {
    message('검색을 불러오지 못했습니다.')
  }
})

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.closest('.codebox')!.querySelector('pre')!.textContent ?? '')
      button.textContent = '복사됨'
    } catch {
      button.textContent = '복사 실패'
    }
    setTimeout(() => (button.textContent = '복사'), 1500)
  })
}
