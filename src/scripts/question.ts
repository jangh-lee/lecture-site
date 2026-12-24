/** 문항 하나의 화면 상태를 바꾼다. reveal이면 정답과 해설을 보인다. */
export function paint(el: HTMLElement, picked: number | undefined, reveal: boolean) {
  const answer = Number(el.dataset.answer)
  for (const opt of el.querySelectorAll<HTMLButtonElement>('.opt')) {
    const i = Number(opt.dataset.i)
    const state = !reveal ? '' : i === answer ? 'right' : i === picked ? 'wrong' : ''
    opt.disabled = reveal
    opt.setAttribute('aria-pressed', String(i === picked))
    if (state) opt.dataset.state = state
    else delete opt.dataset.state
    opt.querySelector('i')!.textContent = state === 'right' ? '정답' : state === 'wrong' ? '내 답' : ''
  }
  el.querySelector<HTMLElement>('.exp > div')!.hidden = !reveal
}
export const isRight = (el: HTMLElement, picked: number | undefined) => picked === Number(el.dataset.answer)
export function onPick(root: HTMLElement, pick: (el: HTMLElement, i: number) => void) {
  root.addEventListener('click', (e) => {
    const opt = (e.target as HTMLElement).closest<HTMLButtonElement>('.opt')
    if (opt && !opt.disabled) pick(opt.closest<HTMLElement>('.q')!, Number(opt.dataset.i))
  })
}
