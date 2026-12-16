// Auftrag 019: ARIA tabs for page blocks (Teams plan, one-click deploy). Progressive enhancement:
// without JavaScript the tablist stays hidden and every panel is shown in sequence with its own
// heading. With JavaScript: automatic activation, Arrow keys wrap, Home/End, roving tabindex.

function initTabs(root: HTMLElement, signal: AbortSignal) {
  const tablist = root.querySelector<HTMLElement>('[role="tablist"]');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((tab) =>
    document.getElementById(tab.getAttribute('aria-controls') ?? ''),
  );
  if (!tablist || tabs.length === 0) return;

  function select(index: number, focus: boolean) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i]?.toggleAttribute('hidden', !selected);
    });
    if (focus) tabs[index]?.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index, false), { signal });
    tab.addEventListener(
      'keydown',
      (event) => {
        const last = tabs.length - 1;
        const moves: Record<string, number> = {
          ArrowRight: index === last ? 0 : index + 1,
          ArrowLeft: index === 0 ? last : index - 1,
          Home: 0,
          End: last,
        };
        const next = moves[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
      },
      { signal },
    );
  });
  tablist.hidden = false;
  root.dataset.tabsReady = 'true';
  select(0, false);
}

const abort = new AbortController();
document
  .querySelectorAll<HTMLElement>('[data-tabs]')
  .forEach((root) => initTabs(root, abort.signal));
document.addEventListener('astro:before-swap', () => abort.abort(), { once: true });
