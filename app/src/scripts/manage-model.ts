// Auftrag 015 – S4: typed, framework-free state for the Manage area tabs (C-MNG-01, REQ-SEC-09).
// Measured behaviour (MOTION_SPECIFICATIONS §4.2): 6.5 s per tab, Goals → Cycles → Dashboards →
// Roles → Goals, starts once the section is visible, pauses offscreen with the remaining time,
// hover does not pause, a click selects immediately and stops autoplay [INFERRED like the hero],
// no autoplay under reduced motion [INFERRED]. DESIGN (WCAG 2.2.2): an explicit pause control.

export const MANAGE_TAB_IDS = ['goals', 'cycles', 'dashboards', 'roles'] as const;
export type ManageTabId = (typeof MANAGE_TAB_IDS)[number];

export const MANAGE_TAB_DURATION_MS = 6500;

export type ManageAutoplayStatus =
  | 'running'
  | 'paused-offscreen'
  | 'paused-hidden'
  | 'paused-by-user'
  | 'stopped-by-user'
  | 'disabled';

export interface ManageState {
  activeTab: ManageTabId;
  autoplayStatus: ManageAutoplayStatus;
  elapsedMs: number;
  reducedMotion: boolean;
  inViewport: boolean;
  documentVisible: boolean;
}

export type ManageEvent =
  | { type: 'SELECT_TAB_USER'; tab: ManageTabId }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'VIEWPORT_CHANGE'; inViewport: boolean }
  | { type: 'VISIBILITY_CHANGE'; visible: boolean }
  | { type: 'REDUCED_MOTION_CHANGE'; reduced: boolean }
  | { type: 'TOGGLE_AUTOPLAY' };

export const isManageTabId = (value: unknown): value is ManageTabId =>
  typeof value === 'string' && (MANAGE_TAB_IDS as readonly string[]).includes(value);

// The section starts below the fold: autoplay waits for the first intersection.
export function createInitialManageState(reducedMotion = false): ManageState {
  return {
    activeTab: 'goals',
    autoplayStatus: reducedMotion ? 'disabled' : 'paused-offscreen',
    elapsedMs: 0,
    reducedMotion,
    inViewport: false,
    documentVisible: true,
  };
}

function resumeStatus(state: ManageState): ManageAutoplayStatus {
  if (state.reducedMotion) return 'disabled';
  if (!state.documentVisible) return 'paused-hidden';
  if (!state.inViewport) return 'paused-offscreen';
  return 'running';
}

const nextTab = (tab: ManageTabId): ManageTabId =>
  MANAGE_TAB_IDS[(MANAGE_TAB_IDS.indexOf(tab) + 1) % MANAGE_TAB_IDS.length]!;

export function manageReducer(state: ManageState, event: ManageEvent): ManageState {
  switch (event.type) {
    case 'SELECT_TAB_USER':
      if (!isManageTabId(event.tab)) return state;
      return {
        ...state,
        activeTab: event.tab,
        elapsedMs: 0,
        // Disabled (reduced motion) and an explicit pause stay as they are.
        autoplayStatus:
          state.autoplayStatus === 'disabled' || state.autoplayStatus === 'paused-by-user'
            ? state.autoplayStatus
            : 'stopped-by-user',
      };
    case 'TICK': {
      if (state.autoplayStatus !== 'running' || event.deltaMs <= 0) return state;
      const elapsedMs = state.elapsedMs + event.deltaMs;
      if (elapsedMs < MANAGE_TAB_DURATION_MS) return { ...state, elapsedMs };
      return {
        ...state,
        activeTab: nextTab(state.activeTab),
        elapsedMs: Math.min(elapsedMs - MANAGE_TAB_DURATION_MS, MANAGE_TAB_DURATION_MS - 1),
      };
    }
    case 'VIEWPORT_CHANGE': {
      const next = { ...state, inViewport: event.inViewport };
      if (!event.inViewport && state.autoplayStatus === 'running') {
        return { ...next, autoplayStatus: 'paused-offscreen' };
      }
      if (event.inViewport && state.autoplayStatus === 'paused-offscreen') {
        return { ...next, autoplayStatus: resumeStatus(next) };
      }
      return next;
    }
    case 'VISIBILITY_CHANGE': {
      const next = { ...state, documentVisible: event.visible };
      if (!event.visible && state.autoplayStatus === 'running') {
        return { ...next, autoplayStatus: 'paused-hidden' };
      }
      if (event.visible && state.autoplayStatus === 'paused-hidden') {
        return { ...next, autoplayStatus: resumeStatus(next) };
      }
      return next;
    }
    case 'REDUCED_MOTION_CHANGE': {
      const next = { ...state, reducedMotion: event.reduced, elapsedMs: 0 };
      if (event.reduced) return { ...next, autoplayStatus: 'disabled' };
      if (state.autoplayStatus === 'disabled')
        return { ...next, autoplayStatus: resumeStatus(next) };
      return next;
    }
    case 'TOGGLE_AUTOPLAY':
      if (state.reducedMotion) return state;
      if (state.autoplayStatus === 'paused-by-user' || state.autoplayStatus === 'stopped-by-user') {
        return { ...state, autoplayStatus: resumeStatus(state), elapsedMs: 0 };
      }
      return { ...state, autoplayStatus: 'paused-by-user' };
  }
}

export const manageProgress = (state: ManageState) =>
  state.autoplayStatus === 'stopped-by-user' || state.autoplayStatus === 'disabled'
    ? 0
    : Math.min(1, state.elapsedMs / MANAGE_TAB_DURATION_MS);
