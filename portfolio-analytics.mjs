import { metrikaSink } from './metrika.mjs?v=room-thought'
import { analyticsConfig } from './analytics-config.mjs'

const tag = document.querySelector('script[data-portfolio-analytics]')
const project = tag?.dataset.project || 'home'
const blocked = new URLSearchParams(location.search).get('cheat') === '1' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl
const localPath = /^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(analyticsConfig.localPath || '') ? analyticsConfig.localPath : ''
let metrika
if (!blocked) {
  try { metrika = metrikaSink(analyticsConfig.counter, analyticsConfig.hosts, { clickmap: project === "home" }) } catch { /* The page still works. */ }
}
if (!blocked && (localPath || metrika)) {
  const visit = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('')
  let sequence = 0
  const track = (name, eventProject = project) => {
    if (localPath) {
      try {
        void fetch(localPath, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ schema: 1, product: 'portfolio', visit, sequence: ++sequence, name, project: eventProject }),
          credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error',
        }).catch(() => {})
      } catch { /* Optional transport. */ }
    }
    try {
      if (name === 'page_open') metrika?.hit('portfolio')
      else metrika?.goal('portfolio_' + name, { product: 'portfolio', project: eventProject })
    } catch { /* Optional transport. */ }
  }
  track('page_open')
  if (project !== 'home') track('project_open')
  document.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest('a[data-portfolio-play]')
    if (link) track('play_click', link.dataset.playProject || project)
  }, { capture: true })
}
