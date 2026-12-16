// Auftrag 015 – S4: local consent notice (C-GLB-03, REQ-GLB-04). Shows the notice when no valid
// answer is stored, saves Decline/Accept in localStorage only (consent-model.ts) and reopens it
// from the footer "Cookie settings" button. Nothing is loaded or sent either way.
// Non-modal: no focus trap. On first visit the notice does not take focus; reopened from the
// footer it moves focus to its first button and returns it to the opener on close.
// Auftrag 018 (S8 integration): a first-visit notice has no opener. Closing it used to focus the
// footer "Cookie settings" button, which scrolled every first visit to the page end. Focus now
// returns, without scrolling, to the element focused before the notice (or is simply released).
import {
  CONSENT_STORAGE_KEY,
  isConsentChoice,
  parseConsent,
  serializeConsent,
  type ConsentRecord,
} from '../consent-model';

function readRecord(): ConsentRecord | null {
  try {
    return parseConsent(localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function initConsent(signal: AbortSignal) {
  const banner = document.querySelector<HTMLElement>('[data-consent]');
  if (!banner) return;
  const current = banner.querySelector<HTMLElement>('[data-consent-current]');
  const choices = [...banner.querySelectorAll<HTMLButtonElement>('[data-consent-choice]')];
  const openers = [...document.querySelectorAll<HTMLButtonElement>('[data-consent-open]')];
  let opener: HTMLElement | null = null;
  let lastOutside: HTMLElement | null = null;
  document.addEventListener(
    'focusin',
    (event) => {
      const target = event.target as HTMLElement;
      if (!banner.contains(target)) lastOutside = target;
    },
    { signal },
  );

  function show(from: HTMLElement | null) {
    opener = from;
    const record = readRecord();
    if (current) {
      current.hidden = !record;
      current.textContent = record
        ? ` Current answer: ${record.choice === 'accepted' ? 'accepted' : 'declined'}.`
        : '';
    }
    banner!.dataset.origin = from ? 'settings' : 'first-visit';
    banner!.hidden = false;
    openers.forEach((button) => button.setAttribute('aria-expanded', 'true'));
    if (from) choices[0]?.focus();
  }

  function hide() {
    const hadFocus = banner!.contains(document.activeElement);
    banner!.hidden = true;
    openers.forEach((button) => button.setAttribute('aria-expanded', 'false'));
    const target = opener;
    opener = null;
    if (!hadFocus) return;
    if (target) target.focus();
    else if (lastOutside?.isConnected) lastOutside.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement | null)?.blur();
  }

  choices.forEach((button) =>
    button.addEventListener(
      'click',
      () => {
        const choice = button.dataset.consentChoice;
        if (!isConsentChoice(choice)) return;
        try {
          localStorage.setItem(CONSENT_STORAGE_KEY, serializeConsent(choice));
        } catch {
          // Storage unavailable (private mode): the answer only lasts for this page view.
        }
        banner.dataset.choice = choice;
        hide();
      },
      { signal },
    ),
  );
  openers.forEach((button) => {
    button.setAttribute('aria-controls', banner.id);
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => (banner.hidden ? show(button) : hide()), { signal });
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && !banner.hidden) hide();
    },
    { signal },
  );
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (banner.hidden || banner.dataset.origin !== 'settings') return;
      const target = event.target as Node;
      if (!banner.contains(target) && !openers.some((button) => button.contains(target))) hide();
    },
    { signal },
  );

  if (!readRecord()) show(null);
}
