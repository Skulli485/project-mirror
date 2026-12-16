// Auftrag 015 – S4: testimonial carousel (C-TEAM-03, REQ-SEC-04) on top of the native scroll
// track. Buttons scroll by whole cards (carousel-model.ts), aria-disabled at the edges (focus
// stays on a disabled button instead of being lost), a polite live region announces the visible
// range after a button step. Native scrolling (touch, trackpad, arrow keys on the focused track)
// stays untouched; the buttons follow it. Reduced motion: instant jumps instead of smooth scroll.
import { carouselBounds, carouselTarget, type CarouselMetrics } from '../carousel-model';

const EDGE_PX = 2;

export function initCarousels(signal: AbortSignal, reducedQuery: MediaQueryList) {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-carousel-track]');
    const prev = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
    const status = root.querySelector<HTMLElement>('[data-carousel-status]');
    const items = [...root.querySelectorAll<HTMLElement>('[data-carousel-item]')];
    const list = items[0]?.parentElement;
    if (!track || !prev || !next || !list || !items.length) return;
    let frame = 0;
    let announceTimer = 0;
    let pendingAnnounce = false;

    const metrics = (): CarouselMetrics => ({
      scrollLeft: track.scrollLeft,
      scrollWidth: track.scrollWidth,
      clientWidth: track.clientWidth,
      itemWidth: items[0]!.getBoundingClientRect().width,
      gap: parseFloat(getComputedStyle(list).columnGap) || 0,
    });

    function fullyVisible() {
      const box = track!.getBoundingClientRect();
      return items
        .map((item, index) => ({ rect: item.getBoundingClientRect(), index }))
        .filter(({ rect }) => rect.left >= box.left - EDGE_PX && rect.right <= box.right + EDGE_PX)
        .map(({ index }) => index);
    }

    function update() {
      frame = 0;
      const visible = fullyVisible();
      const bounds = carouselBounds(metrics());
      // Mandatory snapping may stop short of the numeric end; a fully visible last card counts.
      const atStart = bounds.atStart || visible.includes(0);
      const atEnd = bounds.atEnd || visible.includes(items.length - 1);
      prev!.setAttribute('aria-disabled', String(atStart));
      next!.setAttribute('aria-disabled', String(atEnd));
      root.dataset.atStart = String(atStart);
      root.dataset.atEnd = String(atEnd);
    }

    function announce() {
      pendingAnnounce = false;
      clearTimeout(announceTimer);
      const visible = fullyVisible();
      if (!status || !visible.length) return;
      const first = visible[0]! + 1;
      const last = visible[visible.length - 1]! + 1;
      status.textContent =
        first === last
          ? `Showing story ${first} of ${items.length}`
          : `Showing stories ${first} to ${last} of ${items.length}`;
    }

    function step(direction: -1 | 1) {
      const button = direction < 0 ? prev : next;
      if (button?.getAttribute('aria-disabled') === 'true') return;
      pendingAnnounce = true;
      track!.scrollTo({
        left: carouselTarget(metrics(), direction),
        behavior: reducedQuery.matches ? 'auto' : 'smooth',
      });
      clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => pendingAnnounce && announce(), 900);
    }

    prev.addEventListener('click', () => step(-1), { signal });
    next.addEventListener('click', () => step(1), { signal });
    track.addEventListener(
      'scroll',
      () => {
        if (!frame) frame = requestAnimationFrame(update);
      },
      { signal, passive: true },
    );
    track.addEventListener(
      'scrollend',
      () => {
        update();
        if (pendingAnnounce) announce();
      },
      { signal },
    );
    const resize = new ResizeObserver(() => update());
    resize.observe(track);
    signal.addEventListener('abort', () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(announceTimer);
    });
    update();
    root.dataset.carouselReady = '';
  });
}
