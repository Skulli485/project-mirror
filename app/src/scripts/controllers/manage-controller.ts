// Auftrag 015 – S4: binds the Manage area tabs (C-MNG-01, REQ-SEC-09) to the pure reducer in
// manage-model.ts. One rAF clock drives autoplay and the progress bar; an IntersectionObserver
// pauses offscreen (remaining time is kept), visibilitychange pauses hidden tabs. The active panel
// fades in with the measured tab-fade (340 ms, opacity + 6 px rise); reduced motion: no autoplay,
// no fade.
import {
  createInitialManageState,
  isManageTabId,
  manageProgress,
  manageReducer,
  type ManageEvent,
  type ManageState,
} from '../manage-model';

const NAV_KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];

export function initManage(signal: AbortSignal, reducedQuery: MediaQueryList) {
  const root = document.querySelector<HTMLElement>('[data-manage]');
  if (!root) return;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-manage-tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-manage-panel]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-manage-autoplay]');
  let state: ManageState = createInitialManageState(reducedQuery.matches);
  let previous = state;
  let frame = 0;
  let last = performance.now();

  function fade(panel: HTMLElement | undefined) {
    if (!panel || state.reducedMotion) return;
    panel.classList.remove('is-entering');
    void panel.offsetWidth;
    panel.classList.add('is-entering');
  }

  function render() {
    root!.dataset.activeTab = state.activeTab;
    root!.dataset.autoplay = state.autoplayStatus;
    const progress = manageProgress(state);
    tabs.forEach((tab) => {
      const selected = tab.dataset.manageTab === state.activeTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.style.setProperty('--progress', selected ? progress.toFixed(4) : '0');
    });
    panels.forEach((panel) => {
      const active = panel.dataset.managePanel === state.activeTab;
      panel.toggleAttribute('data-active', active);
      panel.toggleAttribute('inert', !active);
    });
    if (toggle) {
      const paused =
        state.autoplayStatus === 'paused-by-user' || state.autoplayStatus === 'stopped-by-user';
      const label = paused ? 'Resume automatic tab rotation' : 'Pause automatic tab rotation';
      toggle.hidden = state.reducedMotion;
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
    if (previous.activeTab !== state.activeTab) {
      fade(panels.find((panel) => panel.dataset.managePanel === state.activeTab));
    }
    previous = state;
  }

  function dispatch(event: ManageEvent) {
    const next = manageReducer(state, event);
    if (next === state) return;
    state = next;
    render();
  }

  function tick(time: number) {
    const delta = Math.min(250, time - last);
    last = time;
    if (state.autoplayStatus === 'running') dispatch({ type: 'TICK', deltaMs: delta });
    frame = requestAnimationFrame(tick);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener(
      'click',
      () => {
        const id = tab.dataset.manageTab;
        if (isManageTabId(id)) dispatch({ type: 'SELECT_TAB_USER', tab: id });
      },
      { signal },
    );
    tab.addEventListener(
      'keydown',
      (event) => {
        if (!NAV_KEYS.includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        const target =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? tabs.length - 1
              : (index + direction + tabs.length) % tabs.length;
        const nextTab = tabs[target];
        const id = nextTab?.dataset.manageTab;
        if (!nextTab || !isManageTabId(id)) return;
        nextTab.focus();
        dispatch({ type: 'SELECT_TAB_USER', tab: id });
      },
      { signal },
    );
  });
  toggle?.addEventListener('click', () => dispatch({ type: 'TOGGLE_AUTOPLAY' }), { signal });

  const observer = new IntersectionObserver(
    ([entry]) => dispatch({ type: 'VIEWPORT_CHANGE', inViewport: Boolean(entry?.isIntersecting) }),
    { threshold: 0.2 },
  );
  observer.observe(root.querySelector('.manage-panels') ?? root);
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
  signal.addEventListener('abort', () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  });
  render();
  root.dataset.manageReady = '';
  frame = requestAnimationFrame(tick);
}
