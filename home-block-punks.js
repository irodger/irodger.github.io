for(const link of document.querySelectorAll('link[rel="stylesheet"]')) link.disabled=true;
const template=document.getElementById('bp-page');
document.body.replaceChildren(template.content.cloneNode(true));
const css=document.createElement('link');css.rel='stylesheet';css.href='./home-block-punks.css?v=1';document.head.append(css);
document.body.classList.add('bp-document');document.title='Block Punks · NEFORS GAMES';
(() => {
 const key = 'irodger-language';
 const explicit = new URLSearchParams(location.search).get('lang');
 const valid = value => value === 'ru' || value === 'en';
 let saved;
 try { saved = localStorage.getItem(key); } catch {}
 const lang = valid(explicit) ? explicit : valid(saved) ? saved : /^ru(?:-|$)/i.test(navigator.languages?.[0] || navigator.language || 'ru') ? 'ru' : 'en';
 const target = lang === 'en' ? 'ru' : 'en';
 const link = document.getElementById('language');
 document.documentElement.lang = lang;
 link.textContent = target.toUpperCase();
 link.href = '?project=block-punks&lang=' + target;
 link.hreflang = target;
 link.lang = target;
 link.setAttribute('aria-label', target === 'ru' ? 'Читать по-русски' : 'Read in English');
 link.addEventListener('click', () => { try { localStorage.setItem(key, target); } catch {} });
 if (valid(explicit)) document.getElementById('back').href = './?lang=' + lang + '#projects';
 if (lang === 'en') {
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
  document.querySelectorAll('[data-alt-en]').forEach(el => { el.alt = el.dataset.altEn; });
  document.querySelector('nav').setAttribute('aria-label', 'Navigation');
 }
})();

