export const HERO_VIEW_IDS = [
  'board',
  'table',
  'timeline',
  'calendar',
  'delegation',
  'mentions',
  'schedules',
  'ai-chat',
  'workflows',
] as const;

export type HeroViewId = (typeof HERO_VIEW_IDS)[number];
export type HeroModeId = 'plan' | 'collaborate' | 'automate';
export type AutoplayStatus =
  | 'running'
  | 'paused-offscreen'
  | 'paused-hidden'
  | 'paused-by-user'
  | 'stopped-by-user'
  | 'disabled';

export interface HeroState {
  mode: HeroModeId;
  activeView: HeroViewId;
  autoplayStatus: AutoplayStatus;
  elapsedMs: number;
  reducedMotion: boolean;
  inViewport: boolean;
  documentVisible: boolean;
}

export const HERO_MODES: Record<
  HeroModeId,
  { views: readonly HeroViewId[]; defaultView: HeroViewId }
> = {
  plan: { views: ['board', 'table', 'timeline', 'calendar'], defaultView: 'board' },
  collaborate: { views: HERO_VIEW_IDS, defaultView: 'board' },
  automate: {
    views: ['delegation', 'mentions', 'schedules', 'ai-chat', 'workflows'],
    defaultView: 'delegation',
  },
};

export const viewDuration = (view: HeroViewId) => (view === 'calendar' ? 9500 : 6500);

export function createInitialHeroState(reducedMotion = false): HeroState {
  return {
    mode: 'collaborate',
    activeView: 'board',
    autoplayStatus: reducedMotion ? 'disabled' : 'running',
    elapsedMs: 0,
    reducedMotion,
    inViewport: true,
    documentVisible: true,
  };
}

export type HeroEvent =
  | { type: 'SELECT_MODE'; mode: HeroModeId }
  | { type: 'SELECT_VIEW_USER'; view: HeroViewId }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'VIEWPORT_CHANGE'; inViewport: boolean }
  | { type: 'VISIBILITY_CHANGE'; visible: boolean }
  | { type: 'REDUCED_MOTION_CHANGE'; reduced: boolean }
  | { type: 'TOGGLE_AUTOPLAY' };

function resumeStatus(state: HeroState): AutoplayStatus {
  if (state.reducedMotion) return 'disabled';
  if (!state.documentVisible) return 'paused-hidden';
  if (!state.inViewport) return 'paused-offscreen';
  return 'running';
}

export function heroReducer(state: HeroState, event: HeroEvent): HeroState {
  switch (event.type) {
    case 'SELECT_MODE': {
      const mode = HERO_MODES[event.mode];
      const next = { ...state, mode: event.mode, activeView: mode.defaultView, elapsedMs: 0 };
      // Reference: autoplay continues in the new mode (MEASURED). 013-F DESIGN: an explicit
      // pause via the WCAG 2.2.2 control is a user decision and survives mode changes.
      if (state.autoplayStatus === 'paused-by-user') return next;
      return { ...next, autoplayStatus: resumeStatus(next) };
    }
    case 'SELECT_VIEW_USER':
      if (!HERO_MODES[state.mode].views.includes(event.view)) return state;
      return { ...state, activeView: event.view, elapsedMs: 0, autoplayStatus: 'stopped-by-user' };
    case 'TICK': {
      if (state.autoplayStatus !== 'running' || event.deltaMs <= 0) return state;
      const duration = viewDuration(state.activeView);
      const elapsedMs = state.elapsedMs + event.deltaMs;
      if (elapsedMs < duration) return { ...state, elapsedMs };
      const views = HERO_MODES[state.mode].views;
      const current = views.indexOf(state.activeView);
      return {
        ...state,
        activeView: views[(current + 1) % views.length]!,
        elapsedMs: elapsedMs - duration,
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
      if (state.autoplayStatus === 'disabled') {
        return { ...next, autoplayStatus: resumeStatus(next) };
      }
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

export const progressForState = (state: HeroState) =>
  state.autoplayStatus === 'stopped-by-user'
    ? 0
    : Math.min(1, state.elapsedMs / viewDuration(state.activeView));
