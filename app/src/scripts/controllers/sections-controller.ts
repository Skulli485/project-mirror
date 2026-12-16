// Auftrag 015 – S4: homepage section interactions (carousel, Manage tabs, popovers, consent,
// marquee pause). One AbortController owns every listener; Astro view transitions are not used,
// but the cleanup mirrors the hero controller for safety.
import { initCarousels } from './carousel-controller';
import { initConsent } from './consent-controller';
import { initManage } from './manage-controller';
import { initMarquees } from './marquee-controller';
import { initPopovers } from './popover-controller';

const abort = new AbortController();
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');

initMarquees(abort.signal);
initCarousels(abort.signal, reducedQuery);
initPopovers(abort.signal);
initManage(abort.signal, reducedQuery);
initConsent(abort.signal);

document.addEventListener('astro:before-swap', () => abort.abort(), { once: true });
