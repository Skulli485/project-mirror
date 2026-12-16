import {
  HERO_MODES,
  createInitialHeroState,
  heroReducer,
  progressForState,
  type HeroEvent,
  type HeroModeId,
  type HeroState,
  type HeroViewId,
} from '../hero-model';
import { initHeroParticles } from './hero-particles';

type HeroElement = HTMLElement & { __heroCleanup?: () => void };

function initHero(root: HeroElement) {
  root.__heroCleanup?.();
  const abort = new AbortController();
  const { signal } = abort;
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let state = createInitialHeroState(reducedQuery.matches);
  let previousState: HeroState = state;
  let frame = 0;
  let previousTime = performance.now();
  let titleElapsed = 0;
  let titleIndex = 0;
  const modeButtons = [...root.querySelectorAll<HTMLButtonElement>('[role="radio"][data-mode]')];
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"][data-view]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"][data-panel]')];
  const titleModes = [...root.querySelectorAll<HTMLElement>('[data-title-mode]')];
  const leads = [...root.querySelectorAll<HTMLElement>('[data-lead-mode]')];
  const groups = [...root.querySelectorAll<HTMLElement>('[data-tab-group]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-autoplay-toggle]');
  const pauseIcon = toggle?.querySelector<HTMLElement>('[data-pause-icon]');
  const playIcon = toggle?.querySelector<HTMLElement>('[data-play-icon]');
  const visibleTabs = () => tabs.filter((tab) => !tab.hidden);
  const tablist = root.querySelector<HTMLElement>('[role="tablist"]');

  // 013-F: keep the active tab inside the horizontally scrollable mobile tablist (MEASURED:
  // "aktiver Tab sichtbar") after mode changes and autoplay steps. Scrolls only the tablist,
  // never the page.
  function revealActiveTab() {
    const tab = tabs.find((candidate) => candidate.dataset.view === state.activeView);
    if (!tablist || !tab || tablist.scrollWidth <= tablist.clientWidth) return;
    const offset =
      tab.getBoundingClientRect().left - tablist.getBoundingClientRect().left + tablist.scrollLeft;
    tablist.scrollTo({
      left: offset - (tablist.clientWidth - tab.offsetWidth) / 2,
      behavior: state.reducedMotion ? 'auto' : 'smooth',
    });
  }

  function animate(element: HTMLElement | undefined) {
    if (!element || state.reducedMotion) return;
    element.classList.remove('is-entering');
    void element.offsetWidth;
    element.classList.add('is-entering');
  }

  function render() {
    root.dataset.mode = state.mode;
    root.dataset.view = state.activeView;
    root.dataset.autoplay = state.autoplayStatus;
    modeButtons.forEach((button) => {
      const selected = button.dataset.mode === state.mode;
      button.setAttribute('aria-checked', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    titleModes.forEach((title) => (title.hidden = title.dataset.titleMode !== state.mode));
    leads.forEach((lead) => (lead.hidden = lead.dataset.leadMode !== state.mode));
    const allowed = HERO_MODES[state.mode].views;
    tabs.forEach((tab) => {
      const id = tab.dataset.view as HeroViewId;
      const selected = id === state.activeView;
      tab.hidden = !allowed.includes(id);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab
        .querySelector<HTMLElement>('.demo-tab__progress')
        ?.style.setProperty('--progress', selected ? String(progressForState(state)) : '0');
    });
    groups.forEach((group) => (group.hidden = state.mode !== 'collaborate'));
    panels.forEach((panel) => (panel.hidden = panel.dataset.panel !== state.activeView));
    const paused = state.autoplayStatus !== 'running';
    if (toggle) {
      toggle.disabled = state.reducedMotion;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute(
        'aria-label',
        state.reducedMotion
          ? 'Automatic preview disabled by reduced motion'
          : paused
            ? 'Play automatic preview'
            : 'Pause automatic preview',
      );
    }
    if (pauseIcon) pauseIcon.hidden = paused;
    if (playIcon) playIcon.hidden = !paused;
    if (previousState.mode !== state.mode || previousState.activeView !== state.activeView) {
      revealActiveTab();
    }
    if (previousState.mode !== state.mode) {
      titleIndex = 0;
      titleElapsed = 0;
      setRotatingWord();
      syncAllSlotWidths();
      animate(titleModes.find((title) => title.dataset.titleMode === state.mode));
      animate(leads.find((lead) => lead.dataset.leadMode === state.mode));
      animate(panels.find((panel) => panel.dataset.panel === state.activeView));
    } else if (previousState.activeView !== state.activeView) {
      animate(panels.find((panel) => panel.dataset.panel === state.activeView));
    }
    previousState = state;
  }

  function dispatch(event: HeroEvent) {
    state = heroReducer(state, event);
    render();
  }
  // 013-F: the slot width follows the active term (MEASURED 500 ms glide, see base.css).
  function syncSlotWidth(slot: HTMLElement | null | undefined, animate: boolean) {
    const active = slot?.querySelector<HTMLElement>(':scope > .is-active');
    if (!slot || !active || slot.offsetParent === null) return;
    if (!animate) slot.style.transition = 'none';
    slot.style.width = `${active.offsetWidth}px`;
    if (!animate) {
      void slot.offsetWidth;
      slot.style.removeProperty('transition');
    }
  }
  function syncAllSlotWidths() {
    root
      .querySelectorAll<HTMLElement>('[data-rotating-words]')
      .forEach((slot) => syncSlotWidth(slot, false));
  }
  function setRotatingWord() {
    const activeTitle = titleModes.find((title) => title.dataset.titleMode === state.mode);
    const slot = activeTitle?.querySelector<HTMLElement>('[data-rotating-words]');
    const words = [...(slot?.querySelectorAll<HTMLElement>(':scope > span') ?? [])];
    const nextIndex = words.length ? titleIndex % words.length : 0;
    words.forEach((word, index) => {
      const wasActive = word.classList.contains('is-active');
      word.classList.toggle('is-active', index === nextIndex);
      word.classList.toggle('is-leaving', wasActive && index !== nextIndex);
    });
    syncSlotWidth(slot, !state.reducedMotion);
  }
  function tick(time: number) {
    const delta = Math.min(250, time - previousTime);
    previousTime = time;
    if (state.autoplayStatus === 'running') dispatch({ type: 'TICK', deltaMs: delta });
    if (
      !state.reducedMotion &&
      state.autoplayStatus === 'running' &&
      state.inViewport &&
      state.documentVisible &&
      state.mode !== 'collaborate'
    ) {
      titleElapsed += delta;
      if (titleElapsed >= 3000) {
        titleElapsed -= 3000;
        titleIndex += 1;
        setRotatingWord();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  modeButtons.forEach((button, index) => {
    button.addEventListener(
      'click',
      () => dispatch({ type: 'SELECT_MODE', mode: button.dataset.mode as HeroModeId }),
      { signal },
    );
    button.addEventListener(
      'keydown',
      (event) => {
        if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key))
          return;
        event.preventDefault();
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? modeButtons.length - 1
              : (index + direction + modeButtons.length) % modeButtons.length;
        modeButtons[next]?.focus();
        dispatch({ type: 'SELECT_MODE', mode: modeButtons[next]?.dataset.mode as HeroModeId });
      },
      { signal },
    );
  });
  tabs.forEach((tab) => {
    tab.addEventListener(
      'click',
      () => dispatch({ type: 'SELECT_VIEW_USER', view: tab.dataset.view as HeroViewId }),
      { signal },
    );
    tab.addEventListener(
      'keydown',
      (event) => {
        if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key))
          return;
        event.preventDefault();
        const currentTabs = visibleTabs();
        const current = currentTabs.indexOf(tab);
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? currentTabs.length - 1
              : (current + direction + currentTabs.length) % currentTabs.length;
        const nextTab = currentTabs[next];
        nextTab?.focus();
        nextTab?.scrollIntoView({
          block: 'nearest',
          inline: 'center',
          behavior: state.reducedMotion ? 'auto' : 'smooth',
        });
        if (nextTab)
          dispatch({ type: 'SELECT_VIEW_USER', view: nextTab.dataset.view as HeroViewId });
      },
      { signal },
    );
  });
  toggle?.addEventListener('click', () => dispatch({ type: 'TOGGLE_AUTOPLAY' }), { signal });
  const observer = new IntersectionObserver(
    ([entry]) => dispatch({ type: 'VIEWPORT_CHANGE', inViewport: Boolean(entry?.isIntersecting) }),
    { threshold: 0.05 },
  );
  observer.observe(root.querySelector('[data-hero-copy]') ?? root);
  document.addEventListener(
    'visibilitychange',
    () => dispatch({ type: 'VISIBILITY_CHANGE', visible: !document.hidden }),
    { signal },
  );
  reducedQuery.addEventListener(
    'change',
    (event) => dispatch({ type: 'REDUCED_MOTION_CHANGE', reduced: event.matches }),
    { signal },
  );
  addEventListener('resize', syncAllSlotWidths, { signal, passive: true });
  void document.fonts?.ready.then(() => {
    if (!signal.aborted) syncAllSlotWidths();
  });
  const cleanupParticles = initHeroParticles(root, reducedQuery);
  render();
  syncAllSlotWidths();
  // 013-F: load sequence AN-LOAD-03 (MEASURED): hero text block and active panel tab-fade once.
  animate(root.querySelector<HTMLElement>('[data-hero-copy]') ?? undefined);
  animate(panels.find((panel) => panel.dataset.panel === state.activeView));
  frame = requestAnimationFrame(tick);
  root.__heroCleanup = () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    cleanupParticles();
  };
}

document.querySelectorAll<HeroElement>('[data-hero]').forEach(initHero);
document.addEventListener(
  'astro:before-swap',
  () =>
    document.querySelectorAll<HeroElement>('[data-hero]').forEach((root) => root.__heroCleanup?.()),
  { once: true },
);
