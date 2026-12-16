// Auftrag 019: local list filter (P-020 "Search templates"). Progressive enhancement: without
// JavaScript the field stays hidden and every item is listed. No form, no request, no storage –
// the filter only hides items on this page and announces the number of matches.

function normalize(value: string): string {
  return value.toLocaleLowerCase('en').normalize('NFKD').replaceAll(/\p{M}/gu, '').trim();
}

function initFilter(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>('[data-filter-input]');
  const field = root.querySelector<HTMLElement>('[data-filter-field]');
  const count = root.querySelector<HTMLElement>('[data-filter-count]');
  const empty = root.querySelector<HTMLElement>('[data-filter-empty]');
  const items = [...root.querySelectorAll<HTMLElement>('[data-filter-item]')];
  if (!input || !field || items.length === 0) return;

  const texts = items.map((item) => normalize(item.dataset.filterText ?? item.textContent ?? ''));
  const noun = root.dataset.filterNoun ?? 'items';

  const apply = () => {
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    items.forEach((item, index) => {
      const match = words.every((word) => texts[index]?.includes(word));
      item.hidden = !match;
      if (match) shown += 1;
    });
    if (count) {
      count.textContent =
        words.length === 0 ? `${items.length} ${noun}` : `${shown} of ${items.length} ${noun}`;
    }
    if (empty) empty.hidden = shown > 0;
  };

  input.addEventListener('input', apply);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value !== '') {
      input.value = '';
      apply();
    }
  });
  field.hidden = false;
  root.dataset.filterReady = '';
  apply();
}

document.querySelectorAll<HTMLElement>('[data-filter]').forEach(initFilter);
