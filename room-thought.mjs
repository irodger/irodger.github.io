
const KEY = 'irodger.room-thought.v1'
const delay = 30_000
const duration = 9_000
const lines = [
  'Код подождёт. Может, в офисный tower defense?',
  'У меня ж тут Backlog Defence. Вместо башен — сотрудники.',
]

export function mountRoomThought(room, {allowed}) {
  const link = room.querySelector('.room-thought')
  if (!link) return {fit() {}, update() {}}
  let shown = false
  try { shown = sessionStorage.getItem(KEY) === '1' } catch { /* One show per page remains. */ }
  let anchor, last = 0, elapsed = 0, hideAt = 0
  let visible = false
  const hide = () => { visible = false; link.hidden = true }
  const inView = () => {
    const box = room.getBoundingClientRect()
    return box.bottom > 0 && box.top < innerHeight - Math.min(box.height * .5, 100)
  }
  const fit = geometry => {
    anchor = geometry
    const {left, top, scale} = geometry
    // Anchor in room artwork coordinates, not viewport percentages.
    const headX = left + 209 * scale
    const x = Math.max(10, Math.min(headX + 12, room.clientWidth - (room.clientWidth <= 350 ? 224 : 221)))
    const y = Math.max(5, top + 78 * scale)
    link.style.setProperty('--thought-x', x + 'px')
    link.style.setProperty('--thought-y', y + 'px')
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && visible && link.contains(document.activeElement)) {
      hide()
      document.querySelector("#scene-toggle")?.focus({preventScroll:true})
    }
  })
  document.addEventListener('visibilitychange', () => { last = 0 })
  return {
    fit,
    update(now) {
      if (shown && !visible) return
      const step = last ? Math.min(1100, now - last) : 0
      last = now
      const eligible = anchor && allowed() && !document.hidden && room.dataset.state === 'code' && inView()
      if (visible) {
        if (!eligible || (now >= hideAt && !link.matches(':hover,:focus-within'))) hide()
        return
      }
      if (!eligible) { elapsed = 0; return }
      elapsed += step
      if (elapsed < delay) return
      link.querySelector('[data-thought-copy]').textContent = lines[Math.random() < .6 ? 0 : 1]
      shown = visible = true
      hideAt = now + duration
      try { sessionStorage.setItem(KEY,'1') } catch { /* Optional storage. */ }
      link.hidden = false
    },
  }
}
