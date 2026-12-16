const header = document.querySelector<HTMLElement>('[data-header]');
const triggers = [...document.querySelectorAll<HTMLButtonElement>('[data-flyout-trigger]')];
const mobileButton = document.querySelector<HTMLButtonElement>('[data-mobile-menu-button]');
const mobilePanel = document.querySelector<HTMLElement>('[data-mobile-panel]');

// Measured reference timing (MOTION_SPECIFICATIONS §4): hover intent ≈ 70 ms, close grace ≈ 230 ms.
const HOVER_INTENT_MS = 70;
const CLOSE_GRACE_MS = 230;

type OpenReason = 'hover' | 'focus' | 'click';
const openReason = new WeakMap<HTMLButtonElement, OpenReason>();
const timers = new WeakMap<HTMLButtonElement, number>();
let suppressFocusOpen = false;

function panelFor(trigger: HTMLButtonElement) {
  return document.getElementById(trigger.getAttribute('aria-controls') ?? '');
}

function itemsFor(trigger: HTMLButtonElement) {
  return [...(panelFor(trigger)?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
}

function isOpen(trigger: HTMLButtonElement) {
  return trigger.getAttribute('aria-expanded') === 'true';
}

function clearTimer(trigger: HTMLButtonElement) {
  window.clearTimeout(timers.get(trigger));
  timers.delete(trigger);
}

function closeFlyouts(except?: HTMLButtonElement) {
  for (const trigger of triggers) {
    if (trigger === except) continue;
    clearTimer(trigger);
    trigger.setAttribute('aria-expanded', 'false');
    openReason.delete(trigger);
    const panel = panelFor(trigger);
    if (panel) panel.hidden = true;
  }
}

function setFlyout(trigger: HTMLButtonElement, open: boolean, reason?: OpenReason) {
  clearTimer(trigger);
  closeFlyouts(open ? trigger : undefined);
  trigger.setAttribute('aria-expanded', String(open));
  if (open && reason) openReason.set(trigger, reason);
  if (!open) openReason.delete(trigger);
  const panel = panelFor(trigger);
  if (panel) panel.hidden = !open;
}

function closeAndReturnFocus(trigger: HTMLButtonElement) {
  setFlyout(trigger, false);
  suppressFocusOpen = true;
  trigger.focus();
  suppressFocusOpen = false;
}

function focusItem(trigger: HTMLButtonElement, index: number) {
  const items = itemsFor(trigger);
  if (!items.length) return;
  items[(index + items.length) % items.length]?.focus();
}

for (const trigger of triggers) {
  const group = trigger.closest<HTMLElement>('.nav-group');

  // Click opens; a second click closes only a panel that was opened by click.
  // A hover- or focus-opened panel therefore stays open when the pointer clicks the trigger.
  trigger.addEventListener('click', () => {
    if (isOpen(trigger) && openReason.get(trigger) === 'click') setFlyout(trigger, false);
    else setFlyout(trigger, true, 'click');
  });
  trigger.addEventListener('focus', () => {
    if (!suppressFocusOpen && !isOpen(trigger)) setFlyout(trigger, true, 'focus');
  });
  trigger.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setFlyout(trigger, true, 'click');
    focusItem(trigger, event.key === 'ArrowDown' ? 0 : -1);
  });

  group?.addEventListener('mouseenter', () => {
    clearTimer(trigger);
    if (isOpen(trigger)) return;
    timers.set(
      trigger,
      window.setTimeout(() => setFlyout(trigger, true, 'hover'), HOVER_INTENT_MS),
    );
  });
  group?.addEventListener('mouseleave', () => {
    clearTimer(trigger);
    if (!isOpen(trigger) || group.contains(document.activeElement)) return;
    timers.set(
      trigger,
      window.setTimeout(() => setFlyout(trigger, false), CLOSE_GRACE_MS),
    );
  });
  // Keyboard users leaving the group (Tab / Shift+Tab) close the panel.
  group?.addEventListener('focusout', (event) => {
    const next = event.relatedTarget as Node | null;
    if (next && group.contains(next)) return;
    if (group.matches(':hover')) return;
    setFlyout(trigger, false);
  });

  const items = itemsFor(trigger);
  items.forEach((item, index) => {
    item.addEventListener('keydown', (event) => {
      const moves: Record<string, number> = {
        ArrowDown: index + 1,
        ArrowUp: index - 1,
        Home: 0,
        End: items.length - 1,
      };
      if (event.key in moves) {
        event.preventDefault();
        focusItem(trigger, moves[event.key] ?? 0);
      }
    });
  });
}

function setMobile(open: boolean) {
  if (!mobileButton || !mobilePanel) return;
  mobileButton.setAttribute('aria-expanded', String(open));
  mobileButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobilePanel.hidden = !open;
  document.body.dataset.mobileMenu = open ? 'open' : 'closed';
}

mobileButton?.addEventListener('click', () =>
  setMobile(mobileButton.getAttribute('aria-expanded') !== 'true'),
);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const owner = triggers.find(
    (trigger) => isOpen(trigger) && panelFor(trigger)?.contains(document.activeElement),
  );
  if (owner) closeAndReturnFocus(owner);
  else closeFlyouts();
  setMobile(false);
});

document.addEventListener('pointerdown', (event) => {
  if (header?.contains(event.target as Node)) return;
  closeFlyouts();
  setMobile(false);
});

matchMedia('(min-width: 1280px)').addEventListener('change', (event) => {
  if (event.matches) setMobile(false);
  else closeFlyouts();
});
