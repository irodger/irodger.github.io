const loaded = new Set()
export function metrikaSink(id, allowHosts, { clickmap = false } = {}) {
  if (!Number.isSafeInteger(id) || id < 1 || !allowHosts.includes(location.hostname)) return null
  if (!loaded.has(id)) {
    if (typeof window.ym !== 'function') {
      const queue = function () { (queue.a ||= []).push(arguments) }
      queue.l = Date.now()
      window.ym = queue
      const script = document.createElement('script')
      script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
      script.async = true
      script.referrerPolicy = 'no-referrer'
      document.head.append(script)
    }
    window.ym(id, 'init', {
      defer: true, clickmap, trackLinks: false, accurateTrackBounce: false,
      webvisor: false, ecommerce: false, url: location.origin + location.pathname,
    })
    loaded.add(id)
  }
  return {
    hit(product) { window.ym(id, 'hit', location.origin + location.pathname, { params: { product } }) },
    goal(name, params) { window.ym(id, 'reachGoal', name, params) },
  }
}
