// Auftrag 015 – S4: pure geometry for the testimonial carousel (C-TEAM-03, REQ-SEC-04).
// MEASURED: Next/Previous move the track by 1160 px at 1440 px (two 560 px cards + 20 px gap),
// no autoplay. Generalised [DESIGN]: one step = as many whole cards as fit into the track width,
// at least one card. Boundaries use a small tolerance for sub-pixel scroll positions.

export interface CarouselMetrics {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  itemWidth: number;
  gap: number;
}

export const CAROUSEL_EDGE_TOLERANCE_PX = 2;

export function carouselStep({ clientWidth, itemWidth, gap }: CarouselMetrics): number {
  const pitch = itemWidth + gap;
  if (pitch <= 0) return Math.max(0, clientWidth);
  const cards = Math.max(1, Math.floor((clientWidth + gap) / pitch));
  return cards * pitch;
}

export function carouselBounds({ scrollLeft, scrollWidth, clientWidth }: CarouselMetrics): {
  atStart: boolean;
  atEnd: boolean;
} {
  const max = Math.max(0, scrollWidth - clientWidth);
  return {
    atStart: scrollLeft <= CAROUSEL_EDGE_TOLERANCE_PX,
    atEnd: scrollLeft >= max - CAROUSEL_EDGE_TOLERANCE_PX,
  };
}

// Target position for one step in a direction, clamped to the scrollable range.
export function carouselTarget(metrics: CarouselMetrics, direction: -1 | 1): number {
  const max = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  const target = metrics.scrollLeft + direction * carouselStep(metrics);
  return Math.min(max, Math.max(0, target));
}
