import { metrikaSink } from '/metrika.js';
import { analyticsConfig } from '/analytics-config.js';

if (location.hostname === 'irodger.ru' && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  const metrika = metrikaSink(analyticsConfig.counter, ['irodger.ru']);
  metrika?.hit('voiti-vaiti');
  let started = false;
  document.addEventListener('click', (event) => {
    if (started || !event.isTrusted || !(event.target instanceof Element)) return;
    if (!event.target.closest('.world-onboarding:not(.creating) > section > button')) return;
    requestAnimationFrame(() => {
      if (started || !document.querySelector('.world-onboarding.creating')) return;
      started = true;
      metrika?.goal('voiti_onboarding_start', {product: 'voiti-vaiti'});
    });
  }, { capture: true });
}
