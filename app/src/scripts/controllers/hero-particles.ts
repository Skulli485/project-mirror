// A-CNV-01 / C-HERO-08 – hero particle field (S2, refined in Auftrag 018 / S7 against
// CANVAS_RECONSTRUCTION_PLAN §6, all parameters [DESIGN]):
// · density ≈ 1 particle per 9 000 px² of the canvas, at most 80 below 768 px and 160 above;
// · radius 0.8–1.6 px, drift 4–12 px/s in a seeded random direction, wrapping at the edges;
// · faint lines between particles closer than 90 px, alpha proportional to proximity, max 0.15;
// · seeded PRNG (mulberry32) – the same layout on every load; the reduced-motion frame is the
//   seeded start frame (static, REQ-GLB-10);
// · runs only while the canvas intersects the viewport and the tab is visible;
// · colours come from CSS custom properties and are re-read on a theme switch, which also redraws
//   a static frame (reduced motion, offscreen) in the same task (REQ-GLB-03, AN-THEME-01).
const AREA_PER_PARTICLE = 9_000;
const LINK_DISTANCE = 90;
const LINK_ALPHA = 0.15;
const SEED = 0x6d697261;

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

type Particle = { x: number; y: number; vx: number; vy: number; radius: number };

export function particleCount(width: number, height: number) {
  const cap = width < 768 ? 80 : 160;
  return Math.max(12, Math.min(cap, Math.round((width * height) / AREA_PER_PARTICLE)));
}

export function initHeroParticles(root: HTMLElement, reducedQuery: MediaQueryList) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-hero-particles]');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return () => undefined;
  const surface = canvas;
  const paint = context;
  let particles: Particle[] = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let visible = true;
  let reduced = reducedQuery.matches;
  let dotColor = '';
  let lineColor = '';

  function readColors() {
    const style = getComputedStyle(root);
    dotColor = style.getPropertyValue('--particle-color').trim() || 'rgba(95, 92, 238, .24)';
    lineColor = style.getPropertyValue('--particle-line-color').trim() || dotColor;
  }

  function seed() {
    const random = mulberry32(SEED);
    particles = Array.from({ length: particleCount(width, height) }, () => {
      const angle = random() * Math.PI * 2;
      const speed = 4 + random() * 8;
      return {
        x: random() * width,
        y: random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 0.8 + random() * 0.8,
      };
    });
    surface.dataset.particleCount = String(particles.length);
  }

  function resize() {
    const box = surface.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio, 2);
    const nextWidth = Math.max(1, Math.round(box.width));
    const nextHeight = Math.max(1, Math.round(box.height));
    surface.width = Math.round(nextWidth * dpr);
    surface.height = Math.round(nextHeight * dpr);
    paint.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (nextWidth !== width || nextHeight !== height || particles.length === 0) {
      width = nextWidth;
      height = nextHeight;
      seed();
    }
  }

  function step(seconds: number) {
    for (const particle of particles) {
      particle.x = (particle.x + particle.vx * seconds + width) % width;
      particle.y = (particle.y + particle.vy * seconds + height) % height;
    }
  }

  function draw() {
    paint.clearRect(0, 0, width, height);
    // Lines in four alpha buckets: one stroke per bucket instead of one per pair.
    const buckets: Path2D[] = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    const limit = LINK_DISTANCE * LINK_DISTANCE;
    for (let i = 0; i < particles.length; i += 1) {
      const a = particles[i]!;
      for (let j = i + 1; j < particles.length; j += 1) {
        const b = particles[j]!;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = dx * dx + dy * dy;
        if (distance >= limit) continue;
        const closeness = 1 - Math.sqrt(distance) / LINK_DISTANCE;
        const path = buckets[Math.min(3, Math.floor(closeness * 4))]!;
        path.moveTo(a.x, a.y);
        path.lineTo(b.x, b.y);
      }
    }
    paint.strokeStyle = lineColor;
    paint.lineWidth = 1;
    buckets.forEach((path, index) => {
      paint.globalAlpha = (LINK_ALPHA * (index + 1)) / 4;
      paint.stroke(path);
    });
    paint.globalAlpha = 1;
    paint.fillStyle = dotColor;
    paint.beginPath();
    for (const particle of particles) {
      paint.moveTo(particle.x + particle.radius, particle.y);
      paint.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    }
    paint.fill();
  }

  const running = () => !reduced && visible && document.visibilityState === 'visible';

  function tick(time: number) {
    // Clamp the step so a long frame (or a resumed tab) never makes particles jump.
    const seconds = last ? Math.min(time - last, 50) / 1000 : 0;
    last = time;
    step(seconds);
    draw();
    frame = running() ? requestAnimationFrame(tick) : 0;
  }

  function sync() {
    if (running()) {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    sync();
  });
  const themeObserver = new MutationObserver(() => {
    readColors();
    draw();
  });
  const onReduced = (event: MediaQueryListEvent) => {
    reduced = event.matches;
    if (reduced) seed();
    draw();
    sync();
  };
  const onResize = () => {
    resize();
    draw();
  };
  observer.observe(surface);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  reducedQuery.addEventListener('change', onReduced);
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', sync);
  readColors();
  resize();
  draw();
  sync();
  return () => {
    observer.disconnect();
    themeObserver.disconnect();
    reducedQuery.removeEventListener('change', onReduced);
    removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', sync);
    cancelAnimationFrame(frame);
  };
}
