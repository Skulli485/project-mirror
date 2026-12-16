// Auftrag 017-B – S6: lifecycle of the Mira illustrations (vignettes, footer scene, social bot).
// · In view: an IntersectionObserver sets [data-art-active] while an artwork intersects the viewport
//   and the document is visible; CSS runs motion only under that attribute (and never under reduced
//   motion). Leaving the viewport removes it, so offscreen art does no animation work. Vignettes
//   replay their short (≤ 5 s) sequence on each entry.
// · Pause: footer scene and social bot loop continuously and carry a pause/resume button
//   (WCAG 2.2.2, same pattern as the marquees); an explicit pause holds until resumed.
// · Social bot at the footer (DL-084, Auftrag 018): the fixed bot would cover the footer scene, so it
//   is docked (faded out, `inert`, motion stopped) while the footer approaches the viewport and comes
//   back when scrolling up. The footer composition stays unchanged; the consent rule is separate (CSS).
// · Social bot lean: Mira tilts towards a fine pointer (max ±6°, ILLUSTRATION_SPECIFICATIONS §4);
//   the kite string follows the hand. No reaction to touch, none under reduced motion or pause.
// · Social bot never covers content (DL-037/DL-088, Auftrag 019): below 1024 px there is no free
//   margin, so CSS hides it. From 1024 px it yields (same fade as docking, `inert`, no motion)
//   whenever its box overlaps text, controls, illustrations or the focused element, and returns
//   only after the area has been free for SHOW_DELAY ms, so it does not flicker while scrolling.
//   Keyboard focus on its own pause button keeps it in place, so focus is never dropped.
const MAX_LEAN = 6;
/** The bot hides slightly before the footer enters the viewport, so it never overlaps the scene. */
const DOCK_MARGIN = '0px 0px 96px 0px';
/** Content the bot must never cover. Canvas backgrounds and layout wrappers are not listed. */
const AVOID_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'summary',
  '[role="tab"]',
  '[tabindex="0"]',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'li',
  'dt',
  'dd',
  'th',
  'td',
  'blockquote',
  'figcaption',
  'pre',
  'img',
  'svg.art',
  '[data-bot-avoid]',
].join(',');
/** The figure does not fill its box to the edge; a small inset avoids hairline false positives. */
const BOT_INSET = 6;
const SHOW_DELAY = 250;

export function initIllustrations(signal: AbortSignal, reducedQuery: MediaQueryList) {
  const artworks = [...document.querySelectorAll<HTMLElement>('[data-art]')];
  const visible = new Map<HTMLElement, boolean>();

  function sync(element: HTMLElement) {
    element.toggleAttribute(
      'data-art-active',
      Boolean(visible.get(element)) &&
        document.visibilityState === 'visible' &&
        !element.hasAttribute('data-bot-docked') &&
        !element.hasAttribute('data-bot-yield'),
    );
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      visible.set(element, entry.isIntersecting);
      sync(element);
    }
  });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  artworks.forEach((element) => observer.observe(element));
  document.addEventListener('visibilitychange', () => artworks.forEach(sync), { signal });

  for (const host of document.querySelectorAll<HTMLElement>('[data-art-pausable]')) {
    const button = host.querySelector<HTMLButtonElement>('[data-art-toggle]');
    if (!button) continue;
    const subject = button.dataset.subject ?? 'animation';
    const render = () => {
      const paused = host.hasAttribute('data-art-paused');
      const label = `${paused ? 'Resume' : 'Pause'} ${subject}`;
      button.setAttribute('aria-label', label);
      button.title = label;
      button.setAttribute('aria-pressed', String(paused));
    };
    button.addEventListener(
      'click',
      () => {
        host.toggleAttribute('data-art-paused');
        render();
      },
      { signal },
    );
    render();
  }

  const bot = document.querySelector<HTMLElement>('[data-social-bot]');
  if (bot) {
    const update = () => {
      // inert: the pause button leaves the tab order and the accessibility tree while hidden.
      bot.inert = bot.hasAttribute('data-bot-docked') || bot.hasAttribute('data-bot-yield');
      sync(bot);
    };
    initBotDock(signal, bot, update);
    initBotYield(signal, bot, update);
  }
  initBotLean(signal, reducedQuery);
}

function initBotDock(signal: AbortSignal, bot: HTMLElement, onChange: () => void) {
  const footer = document.querySelector<HTMLElement>('[data-section="footer"]');
  if (!footer) return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      bot.toggleAttribute('data-bot-docked', Boolean(entry?.isIntersecting));
      onChange();
    },
    { rootMargin: DOCK_MARGIN },
  );
  observer.observe(footer);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

function overlaps(a: DOMRect, b: DOMRect) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

/** True while the bot's box overlaps visible content or the focused element (DL-088). */
function botCoversContent(bot: HTMLElement): boolean {
  const box = bot.getBoundingClientRect();
  if (box.width === 0 || box.height === 0) return false;
  const area = new DOMRect(
    box.left + BOT_INSET,
    box.top + BOT_INSET,
    box.width - 2 * BOT_INSET,
    box.height - 2 * BOT_INSET,
  );
  const active = document.activeElement;
  if (
    active instanceof HTMLElement &&
    active !== document.body &&
    !bot.contains(active) &&
    overlaps(active.getBoundingClientRect(), area)
  ) {
    return true;
  }
  for (const element of document.querySelectorAll(AVOID_SELECTOR)) {
    if (bot.contains(element)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0 || !overlaps(rect, area)) continue;
    // Visual coverage counts, not the accessibility tree: decorative demos (aria-hidden) are visible.
    if (!element.checkVisibility({ visibilityProperty: true })) continue;
    return true;
  }
  return false;
}

function initBotYield(signal: AbortSignal, bot: HTMLElement, onChange: () => void) {
  let frame = 0;
  let timer = 0;
  const set = (value: boolean) => {
    if (bot.hasAttribute('data-bot-yield') === value) return;
    bot.toggleAttribute('data-bot-yield', value);
    onChange();
  };
  // Keyboard focus on the bot's own pause button keeps it in place (never drop focus).
  const focusedInside = () => bot.contains(document.activeElement);
  function check() {
    frame = 0;
    if (focusedInside()) return;
    if (botCoversContent(bot)) {
      window.clearTimeout(timer);
      timer = 0;
      set(true);
    } else if (bot.hasAttribute('data-bot-yield') && !timer) {
      timer = window.setTimeout(() => {
        timer = 0;
        if (!focusedInside()) set(botCoversContent(bot));
      }, SHOW_DELAY);
    }
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(check);
  };
  for (const type of ['scroll', 'resize'] as const) {
    window.addEventListener(type, schedule, { signal, passive: true });
  }
  // Focus moving onto content below the bot, or panels opening/closing (tabs, popovers).
  document.addEventListener('focusin', schedule, { signal });
  document.addEventListener('click', schedule, { signal, passive: true });
  // Content can also change without input: hero autoplay, manage tabs, carousels, popovers.
  const mutations = new MutationObserver(schedule);
  const main = document.querySelector('main') ?? document.body;
  mutations.observe(main, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['hidden', 'class', 'open', 'aria-hidden', 'aria-selected', 'data-state'],
  });
  signal.addEventListener(
    'abort',
    () => {
      mutations.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    },
    { once: true },
  );
  // First decision without a delay: a bot that starts over content never appears there.
  set(botCoversContent(bot));
}

function point(value: string | undefined): [number, number] {
  const [x = 0, y = 0] = (value ?? '').split(' ').map(Number);
  return [x, y];
}

function initBotLean(signal: AbortSignal, reducedQuery: MediaQueryList) {
  const bot = document.querySelector<HTMLElement>('[data-social-bot]');
  const figure = bot?.querySelector<SVGGElement>('[data-bot-figure]');
  const string = bot?.querySelector<SVGPathElement>('[data-bot-string]');
  if (!bot || !figure || !string) return;
  const feet = point(bot.dataset.botFeet);
  const hand = point(bot.dataset.botHand);
  const kite = point(bot.dataset.botKite);
  let target = 0;
  let current = 0;
  let frame = 0;

  function draw(angle: number) {
    const rad = (angle * Math.PI) / 180;
    const dx = hand[0] - feet[0];
    const dy = hand[1] - feet[1];
    const hx = feet[0] + dx * Math.cos(rad) - dy * Math.sin(rad);
    const hy = feet[1] + dx * Math.sin(rad) + dy * Math.cos(rad);
    figure!.setAttribute('transform', `rotate(${angle.toFixed(2)} ${feet[0]} ${feet[1]})`);
    const cx = (hx + kite[0]) / 2 - 30;
    const cy = (hy + kite[1]) / 2 + 10;
    string!.setAttribute(
      'd',
      `M${hx.toFixed(2)} ${hy.toFixed(2)}Q${cx.toFixed(2)} ${cy.toFixed(2)} ${kite[0]} ${kite[1]}`,
    );
  }

  function step() {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.05) current = target;
    draw(current);
    frame = current === target ? 0 : requestAnimationFrame(step);
  }

  function aim(next: number) {
    target = next;
    if (!frame) frame = requestAnimationFrame(step);
  }

  const still = () =>
    reducedQuery.matches ||
    bot.hasAttribute('data-art-paused') ||
    bot.hasAttribute('data-bot-docked') ||
    bot.hasAttribute('data-bot-yield');

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || still()) return;
      const box = bot.getBoundingClientRect();
      const centre = box.left + box.width * 0.3;
      const ratio = (event.clientX - centre) / Math.max(window.innerWidth * 0.5, 1);
      aim(Math.max(-1, Math.min(1, ratio)) * MAX_LEAN);
    },
    { signal, passive: true },
  );
  const settle = () => {
    if (!still()) return;
    if (reducedQuery.matches) {
      // No eased return under reduced motion: straight back to the rest pose.
      cancelAnimationFrame(frame);
      frame = 0;
      target = current = 0;
      draw(0);
    } else aim(0);
  };
  reducedQuery.addEventListener('change', settle, { signal });
  bot.addEventListener('click', settle, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
}

const abort = new AbortController();
initIllustrations(abort.signal, matchMedia('(prefers-reduced-motion: reduce)'));
document.addEventListener('astro:before-swap', () => abort.abort(), { once: true });
