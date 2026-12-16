// Auftrag 015 – S4: non-modal disclosure popovers ([data-popover], Popover.astro).
// Reference (C-AGT-03, I-AGT-01): hover opens, click opens, content reachable by keyboard; the
// trigger has no ARIA state there (MEASURED) – here aria-expanded/aria-controls are added.
// Behaviour [DESIGN, reference timing UNVERIFIED]:
// - fine pointer hover previews after an 80 ms intent delay, leaving closes after 150 ms grace
//   (pointer may travel into the panel, WCAG 1.4.13 hoverable)
// - click / Enter / Space toggles a pinned state
// - Escape closes and returns focus to the trigger; outside pointerdown and focus leaving close
// - only one popover is open at a time; no focus trap (not modal)
// - the panel is flipped above the trigger when there is no room below and clamped to the
//   viewport horizontally

type PopoverRoot = HTMLElement & { __popoverClose?: () => void };

const OPEN_DELAY_MS = 80;
const CLOSE_GRACE_MS = 150;
const EDGE_PX = 12;

export function initPopovers(signal: AbortSignal) {
  const roots = [...document.querySelectorAll<PopoverRoot>('[data-popover]')];
  const hoverQuery = matchMedia('(hover: hover) and (pointer: fine)');

  roots.forEach((root) => {
    const foundTrigger = root.querySelector<HTMLButtonElement>('[data-popover-trigger]');
    const foundPanel = root.querySelector<HTMLElement>('[data-popover-panel]');
    if (!foundTrigger || !foundPanel) return;
    const trigger: HTMLButtonElement = foundTrigger;
    const panel: HTMLElement = foundPanel;
    let pinned = false;
    let openTimer = 0;
    let closeTimer = 0;
    const isOpen = () => !panel.hidden;

    function place() {
      panel.style.setProperty('--popover-shift', '0px');
      root.dataset.placement = 'bottom';
      const rect = panel.getBoundingClientRect();
      const triggerRect = trigger.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      if (rect.bottom > innerHeight - EDGE_PX && triggerRect.top > rect.height + 2 * EDGE_PX) {
        root.dataset.placement = 'top';
      }
      let shift = 0;
      if (rect.left < EDGE_PX) shift = EDGE_PX - rect.left;
      else if (rect.right > viewportWidth - EDGE_PX) shift = viewportWidth - EDGE_PX - rect.right;
      panel.style.setProperty('--popover-shift', `${Math.round(shift)}px`);
    }

    function open(pin: boolean) {
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      pinned = pinned || pin;
      if (isOpen()) return;
      roots.forEach((other) => other !== root && other.__popoverClose?.());
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      root.dataset.open = '';
      place();
    }

    function close(restoreFocus = false) {
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      pinned = false;
      if (!isOpen()) return;
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      delete root.dataset.open;
      if (restoreFocus) trigger.focus();
    }
    root.__popoverClose = () => close(false);

    trigger.addEventListener(
      'click',
      () => {
        if (isOpen() && pinned) close(false);
        else open(true);
      },
      { signal },
    );
    root.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'mouse' || !hoverQuery.matches) return;
        clearTimeout(closeTimer);
        openTimer = window.setTimeout(() => open(false), OPEN_DELAY_MS);
      },
      { signal },
    );
    root.addEventListener(
      'pointerleave',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(openTimer);
        if (!pinned) closeTimer = window.setTimeout(() => close(false), CLOSE_GRACE_MS);
      },
      { signal },
    );
    root.addEventListener(
      'focusout',
      (event) => {
        const next = event.relatedTarget as Node | null;
        if (!next || !root.contains(next)) close(false);
      },
      { signal },
    );
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || !isOpen()) return;
        const focusInside = root.contains(document.activeElement);
        close(focusInside);
        if (focusInside) event.stopPropagation();
      },
      { signal },
    );
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (isOpen() && !root.contains(event.target as Node)) close(false);
      },
      { signal },
    );
    addEventListener('resize', () => isOpen() && place(), { signal, passive: true });
  });
}
