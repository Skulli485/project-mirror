// Auftrag 015 – ADR-013 (WCAG 2.2.2): explicit pause/resume for the two marquees (C-LANG-01,
// C-CHG-02). The CSS hover/focus pause stays; an explicit pause holds until the visitor resumes,
// independent of hover or focus. The button is hidden under reduced motion (nothing moves).
// Auftrag 016 (S5): an offscreen marquee is paused (`data-offscreen`) and continues from the same
// position when it returns – no work for invisible motion. Independent of the explicit pause.
export function initMarquees(signal: AbortSignal) {
  const shells = document.querySelectorAll<HTMLElement>('[data-marquee-shell]');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      (entry.target as HTMLElement).toggleAttribute('data-offscreen', !entry.isIntersecting);
    }
  });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });

  shells.forEach((shell) => {
    observer.observe(shell);
    const button = shell.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
    if (!button) return;
    const subject = button.dataset.subject ?? 'list';
    let paused = false;

    function render() {
      shell.toggleAttribute('data-paused', paused);
      const label = `${paused ? 'Resume' : 'Pause'} scrolling ${subject}`;
      button!.setAttribute('aria-label', label);
      button!.title = label;
    }

    button.addEventListener(
      'click',
      () => {
        paused = !paused;
        render();
      },
      { signal },
    );
    render();
  });
}
