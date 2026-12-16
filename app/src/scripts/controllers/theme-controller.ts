const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const media = matchMedia('(prefers-color-scheme: dark)');

type Preference = 'light' | 'dark' | 'system';

function preference(): Preference {
  const value = root.dataset.themePreference;
  return value === 'light' || value === 'dark' ? value : 'system';
}

function resolved(pref: Preference): 'light' | 'dark' {
  return pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
}

function apply(pref: Preference, persist = true) {
  const theme = resolved(pref);
  root.dataset.themeChanging = 'true';
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.style.colorScheme = theme;
  root.dataset.themePreference = pref;
  if (persist) localStorage.setItem('theme', pref);
  if (toggle)
    toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeChanging));
}

toggle?.addEventListener('click', () => {
  const current = preference();
  apply(current === 'system' ? (media.matches ? 'light' : 'dark') : 'system');
});

media.addEventListener('change', () => {
  if (preference() === 'system') apply('system', false);
});

apply(preference(), false);
