// S6 scenes built from the approved Mira rig (Auftrag 017-B):
//  · A-CNV-12 / C-FTR-04 footer scene "Release Train" (ILLUSTRATION_SPECIFICATIONS §3) – world
//    1440 × 480, a toy train with task cards travels TODO → DOING → DONE through hills.
//  · A-CNV-13 / C-GLB-04 social bot (§4) – Mira holds a kite whose tail carries the social links.
// Inline SVG (deviation from the Canvas plan, ADR-016): crisp at every DPR, themed through the
// token custom properties, animated with CSS on attribute-free layers. No ids except the single
// documented scene clip below; shared shapes come from the page sprite.
import { type Placement, type Pose, type Point, handPoint, place, R, toScene } from './mira-rig.ts';

const f = (n: number) => R(n);

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------
/** Deterministic pseudo-random numbers (mulberry32), so the build output is stable. */
function random(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cloud: flat base, three bumps. */
function cloud(x: number, y: number, w: number) {
  const h = w * 0.34;
  const r1 = h * 0.55;
  const r2 = h * 0.8;
  const r3 = h * 0.5;
  return (
    `M${f(x)} ${f(y)}` +
    `a${f(r1)} ${f(r1)} 0 0 1 ${f(w * 0.28)} ${f(-h * 0.45)}` +
    `a${f(r2)} ${f(r2)} 0 0 1 ${f(w * 0.42)} ${f(-h * 0.1)}` +
    `a${f(r3)} ${f(r3)} 0 0 1 ${f(w * 0.3)} ${f(h * 0.55)}Z`
  );
}

function card(x: number, y: number, w: number, h: number, rotate = 0) {
  return (
    `<g${rotate ? ` transform="rotate(${rotate} ${f(x + w / 2)} ${f(y + h / 2)})"` : ''}>` +
    `<rect class="art__shape" x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="4"/>` +
    `<rect class="art__accent2" x="${f(x + 6)}" y="${f(y + 6)}" width="7" height="7" rx="1.5"/>` +
    `<line class="art__line art__line--detail" x1="${f(x + 17)}" y1="${f(y + 9.5)}" x2="${f(x + w - 6)}" y2="${f(y + 9.5)}"/>` +
    `<line class="art__line art__line--detail" x1="${f(x + 6)}" y1="${f(y + h - 7)}" x2="${f(x + w * 0.6)}" y2="${f(y + h - 7)}"/>` +
    `</g>`
  );
}

function wheel(cx: number, cy: number, r: number) {
  return (
    `<circle class="art__shape" cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<circle class="art__ink" cx="${cx}" cy="${cy}" r="${f(r * 0.28)}"/>`
  );
}

function sign(x: number, label: string, cls: string) {
  const w = 18 + label.length * 9.5;
  return (
    `<g class="scene__sign ${cls}">` +
    `<line class="art__line" x1="${x}" y1="412" x2="${x}" y2="352"/>` +
    `<rect class="art__shape" x="${f(x - w / 2)}" y="322" width="${f(w)}" height="30" rx="6"/>` +
    `<text class="scene__label" x="${x}" y="342" text-anchor="middle">${label}</text>` +
    `</g>`
  );
}

// ---------------------------------------------------------------------------------------------
// A-CNV-12 – Release Train
// ---------------------------------------------------------------------------------------------
/** Train stop positions as translateX offsets from the resting position at DONE (scene px). */
export const TRAIN_STOPS = { start: -1860, todo: -860, doing: -360, done: 0, exit: 960 } as const;

export function releaseTrain() {
  const rnd = random(20261217);
  // Sky: sun (light theme) and stars (dark theme); both rendered, CSS shows one per theme.
  const sun =
    `<g class="scene__sun">` +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return `<line class="art__line" x1="${f(1350 + c * 44)}" y1="${f(92 + s * 44)}" x2="${f(1350 + c * 56)}" y2="${f(92 + s * 56)}"/>`;
    }).join('') +
    `<circle class="art__shape scene__sun-disc" cx="1350" cy="92" r="32"/></g>`;
  const stars =
    `<g class="scene__stars">` +
    Array.from({ length: 26 }, (_, i) => {
      const x = -300 + rnd() * 2040;
      const y = 24 + rnd() * 170;
      const size = 7 + rnd() * 7;
      return `<use class="art__accent2 scene__star scene__star--${i % 3}" href="#mira-shape-sparkle" transform="translate(${f(x)} ${f(y)}) scale(${f(size / 16)})"/>`;
    }).join('') +
    `</g>`;
  const clouds =
    `<g class="scene__clouds">` +
    `<g class="scene__cloud scene__cloud--a"><path class="art__shape" d="${cloud(120, 132, 150)}"/><path class="art__shape" d="${cloud(860, 108, 120)}"/></g>` +
    `<g class="scene__cloud scene__cloud--b"><path class="art__shape" d="${cloud(470, 84, 110)}"/><path class="art__shape" d="${cloud(1100, 150, 96)}"/></g>` +
    `</g>`;
  const hills =
    `<path class="scene__hill scene__hill--back" d="M-400 330C-250 250 -120 240 40 300S300 210 470 270S760 200 960 268S1260 190 1460 262S1720 230 1840 290V430H-400Z"/>` +
    `<path class="scene__hill scene__hill--front" d="M-400 372C-200 330 -40 340 140 366S420 330 620 358S940 324 1140 352S1480 330 1840 360V430H-400Z"/>`;
  const ground =
    `<rect class="scene__ground" x="-400" y="414" width="2240" height="70"/>` +
    `<line class="art__line scene__sleepers" x1="-400" y1="420" x2="1840" y2="420"/>` +
    `<line class="art__line scene__rail" x1="-400" y1="414" x2="1840" y2="414"/>`;
  const tufts =
    `<g class="scene__grass">` +
    Array.from({ length: 30 }, (_, i) => {
      const x = -380 + i * 76 + rnd() * 30;
      const y = 446 + rnd() * 24;
      return `<path class="art__line" d="M${f(x - 6)} ${f(y)}l6 -10 2 10M${f(x + 4)} ${f(y)}l5 -7"/>`;
    }).join('') +
    `</g>`;
  const station =
    `<g class="scene__station">` +
    `<path class="art__shape" d="M1196 412V338H1316V412Z"/>` +
    `<path class="art__shape" d="M1184 340L1256 296L1328 340Z"/>` +
    `<rect class="art__shape" x="1236" y="370" width="26" height="42" rx="3"/>` +
    `<rect class="art__shape scene__window" x="1206" y="356" width="22" height="20" rx="3"/>` +
    `<rect class="art__shape scene__window" x="1276" y="356" width="22" height="20" rx="3"/>` +
    `<rect class="art__shape" x="1220" y="312" width="72" height="22" rx="5"/>` +
    `<text class="scene__label" x="1256" y="328" text-anchor="middle">DONE</text>` +
    `<line class="art__line" x1="1256" y1="296" x2="1256" y2="250"/>` +
    `<g class="scene__flag"><path class="art__accent art__outlined" d="M1256 250l34 9-34 10Z"/></g>` +
    `</g>`;

  // Train (resting at DONE). Engine front x = 1160.
  const driver: Placement = { x: 1056, y: 400, scale: 0.42 };
  const rider: Placement = { x: 800, y: 401, scale: 0.42 };
  const waving: Pose = { name: 'wave', right: { s: -150, e: -30 }, left: { s: 12, e: -6 } };
  const engine =
    `<g class="scene__engine">` +
    place(driver, { view: 'front', expression: 'happy', shadow: false }, 2) +
    `<rect class="art__accent art__outlined" x="1074" y="350" width="86" height="50" rx="12"/>` +
    `<rect class="art__shape" x="1128" y="322" width="16" height="30" rx="3"/>` +
    `<path class="art__shape" d="M1030 400V370H1082V400Z"/>` +
    `<line class="art__line" x1="1034" y1="370" x2="1034" y2="326"/>` +
    `<line class="art__line" x1="1078" y1="370" x2="1078" y2="326"/>` +
    `<rect class="art__shape" x="1024" y="318" width="62" height="10" rx="4"/>` +
    wheel(1050, 404, 11) +
    wheel(1094, 404, 11) +
    wheel(1138, 404, 11) +
    `<g class="scene__smoke">` +
    `<circle class="art__shape scene__puff scene__puff--1" cx="1136" cy="306" r="7"/>` +
    `<circle class="art__shape scene__puff scene__puff--2" cx="1146" cy="286" r="9"/>` +
    `<circle class="art__shape scene__puff scene__puff--3" cx="1160" cy="262" r="11"/>` +
    `</g></g>`;
  const cardWagon =
    `<g class="scene__wagon">` +
    card(894, 338, 44, 30, -7) +
    card(934, 332, 44, 30, 5) +
    card(914, 346, 48, 28, -1) +
    `<path class="art__shape" d="M880 372H1012L1006 400H886Z"/>` +
    `<rect class="art__shape scene__window" x="898" y="380" width="18" height="12" rx="3"/>` +
    `<rect class="art__shape scene__window" x="976" y="380" width="18" height="12" rx="3"/>` +
    wheel(906, 404, 10) +
    wheel(986, 404, 10) +
    `<line class="art__line" x1="1012" y1="392" x2="1030" y2="392"/>` +
    `</g>`;
  const riderWagon =
    `<g class="scene__wagon">` +
    place(
      rider,
      {
        view: 'front',
        pose: waving,
        expression: 'happy',
        shadow: false,
        motion: ['forearm-right'],
      },
      2,
    ) +
    `<path class="art__shape" d="M736 372H866L860 400H742Z"/>` +
    `<rect class="art__shape scene__window" x="752" y="380" width="18" height="12" rx="3"/>` +
    `<rect class="art__shape scene__window" x="832" y="380" width="18" height="12" rx="3"/>` +
    wheel(760, 404, 10) +
    wheel(840, 404, 10) +
    `<line class="art__line" x1="866" y1="392" x2="880" y2="392"/>` +
    `</g>`;
  const train = `<g class="scene__train"><g class="scene__train-motion">${riderWagon}${cardWagon}${engine}</g></g>`;

  // A third Mira waits at the TODO sign and waves the train off.
  const waiter: Placement = { x: 136, y: 412, scale: 0.36 };
  const waiting =
    `<g class="scene__waiter">` +
    place(
      waiter,
      {
        view: 'front',
        pose: { name: 'wave', right: { s: -150, e: -30 } },
        expression: 'curious',
        motion: ['forearm-right'],
      },
      2,
    ) +
    `</g>`;

  return {
    width: 1440,
    height: 480,
    body:
      `<g class="scene__sky">${stars}${sun}</g>` +
      clouds +
      hills +
      ground +
      sign(200, 'TODO', 'scene__sign--todo') +
      sign(720, 'DOING', 'scene__sign--doing') +
      station +
      waiting +
      train +
      tufts,
  };
}

// ---------------------------------------------------------------------------------------------
// A-CNV-13 – Social bot: Mira holds a kite; the tail carries six pennants (links are HTML on top).
// ---------------------------------------------------------------------------------------------
export interface Pennant {
  x: number;
  y: number;
}

export function socialBot() {
  const p: Placement = { x: 66, y: 350, scale: 0.78 };
  const pose: Pose = {
    name: 'kite',
    right: { s: -146, e: -24 },
    left: { s: 18, e: -8 },
    antenna: 6,
  };
  const hand = toScene(p, handPoint('front', 'right', pose));
  const kite = { cx: 178, cy: 92, w: 70, h: 92 };
  const kiteBottom: Point = [kite.cx, kite.cy + kite.h / 2];
  // Tail: a gentle S-curve from the kite down to the lower right.
  const tail: Point[] = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [kite.cx + 50 * t + 14 * Math.sin(t * Math.PI * 2.2), kiteBottom[1] + 8 + 178 * t];
  });
  const pennants: Pennant[] = [6, 12, 18, 24, 30, 36].map((i) => {
    const [x, y] = tail[i] as Point;
    return { x: f(x), y: f(y) };
  });
  const tailPath = `M${tail.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`;
  const bows = pennants
    .map(
      ({ x, y }) =>
        `<path class="art__accent art__outlined" d="M${x} ${y}l-9 -5v10ZM${x} ${y}l9 -5v10Z"/>`,
    )
    .join('');
  const [kx, ky] = kiteBottom;
  const string = `M${f(hand[0])} ${f(hand[1])}Q${f((hand[0] + kx) / 2 - 30)} ${f((hand[1] + ky) / 2 + 10)} ${kx} ${ky}`;
  const body =
    `<g class="bot__kite-tail"><path class="art__line" d="${tailPath}"/>${bows}</g>` +
    `<path class="art__line bot__string" data-bot-string d="${string}"/>` +
    `<g class="bot__kite"><g class="bot__kite-sway">` +
    `<path class="art__accent2 art__outlined" d="M${kite.cx} ${kite.cy - kite.h / 2}L${kite.cx + kite.w / 2} ${kite.cy - 6}L${kite.cx} ${kite.cy + kite.h / 2}L${kite.cx - kite.w / 2} ${kite.cy - 6}Z"/>` +
    `<path class="art__line bot__spar" d="M${kite.cx} ${kite.cy - kite.h / 2 + 4}V${kite.cy + kite.h / 2 - 4}M${kite.cx - kite.w / 2 + 5} ${kite.cy - 6}H${kite.cx + kite.w / 2 - 5}"/>` +
    `<use class="mira__accent2 bot__kite-mark" href="#mira-shape-sparkle" transform="translate(${kite.cx} ${kite.cy - 22}) scale(0.7)"/>` +
    `</g></g>` +
    `<g class="bot__figure" data-bot-figure>` +
    place(p, { view: 'front', pose, expression: 'neutral' }, 2) +
    `</g>`;
  return {
    width: 260,
    height: 360,
    /** Pivot for the pointer lean (Mira's feet) and the hand in rest position. */
    feet: [p.x, p.y] as Point,
    hand,
    kiteBottom,
    pennants,
    body,
  };
}
