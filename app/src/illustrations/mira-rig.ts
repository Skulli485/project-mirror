// Mira rig (ILL-00, approved in Auftrag 017-B). Single source of truth for the character: the
// website illustrations (S6) and the character-sheet generator (app/scripts/build-ill-00.mjs)
// import this module. Node runs it directly (type stripping), so only erasable TypeScript syntax.
//
// Local space per figure: 160 × 160 u, origin top left, y down. Ground y = 151, centre x = 80.
// Joints only ever carry `transform="rotate(angle x y)"`; animation layers carry no transform
// attribute, so CSS animation never replaces a pose. Shapes come from the shared sprite
// (`spriteDefs`), referenced via <use href="#mira-shape-…"> – one set of ids per document.

export type View = 'front' | 'threequarter' | 'side';
export type Point = readonly [number, number];
export interface Joint {
  s: number;
  e: number;
}
export interface Pose {
  name?: string;
  tilt?: number;
  lift?: number;
  antenna?: number;
  left?: Joint;
  right?: Joint;
  near?: Joint;
  legs?: Partial<Record<'left' | 'right' | 'near' | 'far', number>>;
  propsBehindArms?: string;
  propsFront?: string;
  propsFree?: string;
}
export interface FigureOptions {
  view?: View;
  pose?: Pose;
  expression?: string;
  name?: string;
  /** Size tier S (< 48 px figure height): thicker lines, no catchlight and no glint. */
  small?: boolean;
  /** Ground shadow (off when the figure sits or hangs). */
  shadow?: boolean;
  /** Animation layers with a pivot at the joint, e.g. 'forearm-right', 'leg-left', 'body'. */
  motion?: readonly string[];
  /** Legs as outlined tubes (readable over dark UI surfaces). */
  tubeLegs?: boolean;
  /** Extra class on the figure root. */
  className?: string;
}

export const R = (n: number) => Math.round(n * 100) / 100;
export const GROUND = 151;
export const STROKE = 4.5;
export const DETAIL = 3.5;
export const UPPER = 13;
export const FORE = 12;
export const HAND_R = 5.5;
export const HAND_OFF = 4;
export const LEG = 13;
export const HIP_Y = 128;
export const PELVIS: Point = [80, 128];
export const EYE_Y = 66;
export const EYE_RY = 9.5;
/** Figure height from antenna tip to sole (u). */
export const FIGURE_HEIGHT = 145;

export interface Arm {
  side: 'left' | 'right' | 'near';
  sx: number;
  sy: number;
  layer: 'front' | 'back';
  out: number;
}
export interface Leg {
  side: 'left' | 'right' | 'near' | 'far';
  hx: number;
  toe: number;
  layer?: 'back';
}
interface ViewDef {
  hw: number;
  eyes: { x: number; rx: number }[];
  mouth: { x: number; w: number };
  chest: { x: number; hw: number };
  glint: { x: number; y: number; w: number };
  antenna: { base: Point; tip: Point };
  arms: Arm[];
  legs: Leg[];
}

export const views: Record<View, ViewDef> = {
  front: {
    hw: 40,
    eyes: [
      { x: 66, rx: 6.5 },
      { x: 94, rx: 6.5 },
    ],
    mouth: { x: 80, w: 6 },
    chest: { x: 80, hw: 7 },
    glint: { x: 56, y: 50, w: 7 },
    antenna: { base: [80, 30], tip: [85.5, 13] },
    arms: [
      { side: 'left', sx: 41, sy: 92, layer: 'front', out: 1 },
      { side: 'right', sx: 119, sy: 92, layer: 'front', out: -1 },
    ],
    legs: [
      { side: 'left', hx: 68, toe: -2 },
      { side: 'right', hx: 92, toe: 2 },
    ],
  },
  threequarter: {
    hw: 36,
    eyes: [
      { x: 79, rx: 6.4 },
      { x: 100, rx: 5 },
    ],
    mouth: { x: 90, w: 5.5 },
    chest: { x: 89, hw: 5.5 },
    glint: { x: 55, y: 50, w: 6.5 },
    antenna: { base: [82, 30], tip: [88, 13] },
    arms: [
      { side: 'right', sx: 108, sy: 94, layer: 'back', out: -1 },
      { side: 'left', sx: 46, sy: 92, layer: 'front', out: 1 },
    ],
    legs: [
      { side: 'right', hx: 92, toe: 4, layer: 'back' },
      { side: 'left', hx: 70, toe: 3 },
    ],
  },
  side: {
    hw: 30,
    eyes: [{ x: 100, rx: 4 }],
    mouth: { x: 101, w: 3.5 },
    chest: { x: 105, hw: 2 },
    glint: { x: 64, y: 48, w: 6 },
    antenna: { base: [78, 30], tip: [84, 14] },
    arms: [{ side: 'near', sx: 82, sy: 92, layer: 'front', out: 0 }],
    legs: [
      { side: 'far', hx: 76, toe: 4, layer: 'back' },
      { side: 'near', hx: 84, toe: 4 },
    ],
  },
};

/** Capsule body: upper half ellipse (rx = hw, ry = 40), lower corner radius r. */
export function bodyPath(hw: number) {
  const cx = 80;
  const r = Math.min(24, hw * 0.6);
  const l = cx - hw;
  const rr = cx + hw;
  return `M${l} 70A${hw} 40 0 0 1 ${rr} 70L${rr} ${130 - r}A${r} ${r} 0 0 1 ${rr - r} 130L${l + r} 130A${r} ${r} 0 0 1 ${l} ${130 - r}Z`;
}

export const chestPath = ({ x, hw }: { x: number; hw: number }) =>
  `M${x} 97L${x + hw} 106L${x} 115L${x - hw} 106Z`;

/** Two-joint IK: shoulder s, target hand centre t, bend direction (+1/−1). Angles in degrees. */
export function ik([sx, sy]: Point, [tx, ty]: Point, bend: number): Joint {
  const a = UPPER;
  const b = FORE + HAND_OFF;
  const dx = tx - sx;
  const dy = ty - sy;
  const d = Math.min(Math.hypot(dx, dy), a + b - 0.01);
  const base = Math.atan2(-dx, dy);
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const θs = base + bend * A;
  const cosE = (a * a + b * b - d * d) / (2 * a * b);
  const E = Math.PI - Math.acos(Math.max(-1, Math.min(1, cosE)));
  return { s: R((θs * 180) / Math.PI), e: R((-bend * E * 180) / Math.PI) };
}

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Rotates point p around centre c by deg (SVG sense, clockwise positive). */
export function rotatePoint([px, py]: Point, [cx, cy]: Point, deg: number): Point {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  const dx = px - cx;
  const dy = py - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

/** Forward kinematics: hand centre of an arm in figure space (torso tilt and lift included). */
export function handPoint(view: View, side: Arm['side'], pose: Pose): Point {
  const arm = views[view].arms.find((a) => a.side === side);
  if (!arm) throw new Error(`no arm ${side} in ${view}`);
  const p = pose[side] ?? { s: arm.out * 16, e: arm.out * -6 };
  const elbow: Point = [arm.sx, arm.sy + UPPER];
  const hand: Point = [arm.sx, arm.sy + UPPER + FORE + HAND_OFF];
  const inArm = rotatePoint(hand, elbow, p.e);
  const inTorso = rotatePoint(inArm, [arm.sx, arm.sy], p.s);
  const tilted = rotatePoint(inTorso, PELVIS, pose.tilt ?? 0);
  return [tilted[0], tilted[1] - (pose.lift ?? 0)];
}

/** Base expressions as approved on the character sheet. */
export const expressions: Record<
  string,
  { eyes: string; mouth: string; look: Point; label: string }
> = {
  neutral: { eyes: 'open', mouth: 'smile', look: [0, 0], label: 'Neutral / offen' },
  blink: { eyes: 'closed', mouth: 'smile', look: [0, 0], label: 'Blinzeln (zu)' },
  happy: { eyes: 'happy', mouth: 'open', look: [0, 0], label: 'Freudig' },
  focused: { eyes: 'focused', mouth: 'line', look: [0, 2], label: 'Fokussiert' },
  curious: { eyes: 'curious', mouth: 'o', look: [1.5, 0], label: 'Neugierig' },
  thinking: { eyes: 'thinking', mouth: 'flat', look: [2.5, -2.5], label: 'Nachdenklich' },
  talking: { eyes: 'open', mouth: 'open', look: [1.5, 0], label: 'Erklärend' },
};

/** Situational expressions for the vignettes (combinations of the approved eye and mouth parts). */
export const sceneExpressions: typeof expressions = {
  proud: { eyes: 'happy', mouth: 'smile', look: [0, 0], label: 'Stolz' },
  relaxed: { eyes: 'closed', mouth: 'smile', look: [0, 0], label: 'Entspannt' },
  effort: { eyes: 'focused', mouth: 'smile', look: [-1.5, 0], label: 'Angestrengt-fröhlich' },
  attentive: { eyes: 'open', mouth: 'line', look: [0, 0], label: 'Aufmerksam' },
  excited: { eyes: 'happy', mouth: 'open', look: [1.5, 0], label: 'Begeistert' },
};

const allExpressions = () => ({ ...expressions, ...sceneExpressions });

export function eyesMarkup(view: View, kind: string) {
  const v = views[view];
  return v.eyes
    .map((e, i) => {
      const side = v.eyes.length === 1 ? 'near' : i === 0 ? 'left' : 'right';
      const cls = `mira__eye mira__eye--${side}`;
      const x = e.x;
      const y = EYE_Y;
      let shape: string;
      if (kind === 'closed') {
        shape = `<path class="mira__lid" d="M${R(x - e.rx)} ${y + 1}Q${x} ${y + 4.5} ${R(x + e.rx)} ${y + 1}"/>`;
      } else if (kind === 'happy') {
        shape = `<path class="mira__lid" d="M${R(x - e.rx)} ${y + 3}Q${x} ${y - 8} ${R(x + e.rx)} ${y + 3}"/>`;
      } else if (kind === 'focused') {
        shape =
          `<ellipse class="mira__pupil" cx="${x}" cy="${y + 1.5}" rx="${e.rx}" ry="6.5"/>` +
          `<circle class="mira__catchlight" cx="${R(x + e.rx * 0.34)}" cy="${R(y - 0.8)}" r="${R(Math.min(1.9, e.rx * 0.3))}"/>`;
      } else {
        let rx = e.rx;
        let ry = EYE_RY;
        let cy = y;
        if (kind === 'curious' && (side === 'right' || side === 'near')) {
          rx += 1;
          ry += 1.5;
          cy -= 2;
        }
        shape =
          `<ellipse class="mira__pupil" cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}"/>` +
          `<circle class="mira__catchlight" cx="${R(x + rx * 0.34)}" cy="${R(cy - ry * 0.38)}" r="${R(Math.min(2.2, rx * 0.36))}"/>`;
      }
      return `<g class="${cls}" data-joint="eye" data-origin="${x} ${y}"><g class="mira__eye-blink">${shape}</g></g>`;
    })
    .join('');
}

export function mouthMarkup(view: View, kind: string) {
  const { x, w } = views[view].mouth;
  const y = 84;
  if (kind === 'open')
    return `<path class="mira__mouth mira__mouth--open" data-mouth="open" d="M${R(x - w - 0.5)} ${y - 1}Q${x} ${y + 10} ${R(x + w + 0.5)} ${y - 1}Z"/>`;
  if (kind === 'flat')
    return `<path class="mira__mouth" data-mouth="flat" d="M${R(x - w * 0.6)} ${y + 2.5}L${R(x + w * 0.6)} ${y + 1.5}"/>`;
  if (kind === 'line')
    return `<path class="mira__mouth" data-mouth="line" d="M${R(x - w * 0.55)} ${y + 2}L${R(x + w * 0.55)} ${y + 2}"/>`;
  if (kind === 'o')
    return `<ellipse class="mira__mouth mira__mouth--open" data-mouth="o" cx="${x}" cy="${y + 2}" rx="2.6" ry="3.2"/>`;
  return `<path class="mira__mouth" data-mouth="smile" d="M${R(x - w)} ${y}Q${x} ${y + 5.5} ${R(x + w)} ${y}"/>`;
}

/**
 * Attribute-free animation layer with its pivot at (x, y): the pivot is moved to the local
 * origin, so a CSS rotate (default transform-origin 0 0 for SVG) turns around the joint.
 */
export function pivot(x: number, y: number, cls: string, inner: string) {
  return `<g transform="translate(${x} ${y})"><g class="${cls}"><g transform="translate(${-x} ${-y})">${inner}</g></g></g>`;
}

export function armMarkup(arm: Arm, pose: Pose, motion: readonly string[] = []) {
  const p = pose[arm.side] ?? { s: arm.out * 16, e: arm.out * -6 };
  const { sx, sy } = arm;
  const ey = sy + UPPER;
  let fore =
    `<line class="mira__limb" x1="${sx}" y1="${ey}" x2="${sx}" y2="${ey + FORE}"/>` +
    `<use class="mira__hand" href="#mira-shape-hand" x="${sx}" y="${ey + FORE + HAND_OFF}"/>`;
  if (motion.includes(`forearm-${arm.side}`))
    fore = pivot(sx, ey, `mira__motion mira__motion--forearm-${arm.side}`, fore);
  let inner =
    `<line class="mira__limb mira__upper-arm" x1="${sx}" y1="${sy}" x2="${sx}" y2="${ey}"/>` +
    `<g class="mira__forearm" data-joint="elbow" data-origin="${sx} ${ey}" transform="rotate(${p.e} ${sx} ${ey})">${fore}</g>`;
  if (motion.includes(`arm-${arm.side}`))
    inner = pivot(sx, sy, `mira__motion mira__motion--arm-${arm.side}`, inner);
  return (
    `<g class="mira__arm mira__arm--${arm.side}" data-joint="shoulder" data-origin="${sx} ${sy}" transform="rotate(${p.s} ${sx} ${sy})">` +
    inner +
    `<use class="mira__shoulder" href="#mira-shape-joint" x="${sx}" y="${sy}"/>` +
    `</g>`
  );
}

export function legMarkup(leg: Leg, pose: Pose, motion: readonly string[] = [], tube = false) {
  const a = pose.legs?.[leg.side] ?? 0;
  const { hx } = leg;
  const line = `x1="${hx}" y1="${HIP_Y}" x2="${hx}" y2="${HIP_Y + LEG}"`;
  let inner =
    (tube
      ? `<line class="mira__limb mira__limb--tube-outer" ${line}/><line class="mira__limb--tube-inner" ${line}/>`
      : `<line class="mira__limb" ${line}/>`) +
    `<use class="mira__foot" href="#mira-shape-foot" x="${hx + leg.toe}" y="${HIP_Y + LEG + 4}"/>`;
  if (motion.includes(`leg-${leg.side}`))
    inner = pivot(hx, HIP_Y, `mira__motion mira__motion--leg-${leg.side}`, inner);
  return (
    `<g class="mira__leg mira__leg--${leg.side}" data-joint="hip" data-origin="${hx} ${HIP_Y}" transform="rotate(${a} ${hx} ${HIP_Y})">` +
    inner +
    `</g>`
  );
}

/** Props shared by the character sheet and the scenes. */
export const props = {
  thoughtDots: () =>
    `<g class="mira__prop mira__prop--thought">` +
    [
      [110, 24, 2.6],
      [119, 14, 3.6],
      [131, 3, 4.8],
    ]
      .map(([x, y, r]) => `<circle class="mira__accent2" cx="${x}" cy="${y}" r="${r}"/>`)
      .join('') +
    `</g>`,
  card: (x: number, y: number, w = 46, h = 28) =>
    `<g class="mira__prop mira__prop--card"><rect class="mira__card" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>` +
    `<rect class="mira__accent2-fill" x="${x + 7}" y="${y + 7}" width="7" height="7" rx="1.5"/>` +
    `<line class="mira__card-line" x1="${x + 19}" y1="${y + 10.5}" x2="${x + w - 7}" y2="${y + 10.5}"/>` +
    `<line class="mira__card-line" x1="${x + 7}" y1="${y + 20}" x2="${x + w - 13}" y2="${y + 20}"/></g>`,
  sparkles: (list: readonly (readonly [number, number, number])[]) =>
    `<g class="mira__prop mira__prop--sparkles">` +
    list
      .map(
        ([x, y, s]) =>
          `<use class="mira__accent2" href="#mira-shape-sparkle" transform="translate(${x} ${y}) scale(${s})"/>`,
      )
      .join('') +
    `</g>`,
};

/**
 * One figure instance:
 * .mira > .mira__shadow, .mira__float > .mira__lift > legs, .mira__torso (rotate about pelvis)
 *   > back arms, .mira__antenna > .mira__antenna-sway, .mira__body, .mira__glint,
 *     .mira__face > .mira__eyes, .mira__mouth, .mira__chest, front arms.
 */
export function mira({
  view = 'front',
  pose = {},
  expression = 'neutral',
  name = '',
  small = false,
  shadow = true,
  motion = [],
  tubeLegs = false,
  className = '',
}: FigureOptions = {}) {
  const v = views[view];
  const ex = allExpressions()[expression];
  if (!ex) throw new Error(`unknown expression ${expression}`);
  const [lx, ly] = ex.look;
  const tilt = pose.tilt ?? 0;
  const lift = pose.lift ?? 0;
  const shadowScale = pose.lift ? 0.72 : 1;
  const legsBack = v.legs.filter((l) => l.layer === 'back');
  const legsFront = v.legs.filter((l) => l.layer !== 'back');
  const armsBack = v.arms.filter((a) => a.layer === 'back');
  const armsFront = v.arms.filter((a) => a.layer !== 'back');
  const [ax, ay] = v.antenna.base;
  const [tx, ty] = v.antenna.tip;
  const g = v.glint;
  const cls = ['mira', small ? 'mira-size-s' : '', className].filter(Boolean).join(' ');
  let torso =
    armsBack.map((a) => armMarkup(a, pose, motion)).join('') +
    `<g class="mira__antenna" data-joint="antenna" data-origin="${ax} ${ay}" transform="rotate(${pose.antenna ?? 0} ${ax} ${ay})"><g class="mira__antenna-sway">` +
    `<path class="mira__limb" d="M${ax} ${ay}L${tx} ${ty + 4}"/>` +
    `<circle class="mira__antenna-tip" cx="${tx}" cy="${ty}" r="5.5"/></g></g>` +
    `<use class="mira__body" href="#mira-shape-body-${view}"/>` +
    `<rect class="mira__glint" x="${R(g.x - g.w / 2)}" y="${g.y - 12}" width="${g.w}" height="24" rx="${g.w / 2}" transform="rotate(38 ${g.x} ${g.y})"/>` +
    `<g class="mira__face" transform="translate(${lx} ${ly})"><g class="mira__eyes" data-expression="${expression}">${eyesMarkup(view, ex.eyes)}</g>${mouthMarkup(view, ex.mouth)}</g>` +
    `<use class="mira__chest" href="#mira-shape-chest-${view}"/>` +
    (pose.propsBehindArms ?? '') +
    armsFront.map((a) => armMarkup(a, pose, motion)).join('') +
    (pose.propsFront ?? '');
  if (motion.includes('torso'))
    torso = pivot(PELVIS[0], PELVIS[1], 'mira__motion mira__motion--torso', torso);
  return (
    `<g class="${cls}" data-view="${view}" data-pose="${name}" data-expression="${expression}">` +
    (shadow
      ? `<ellipse class="mira__shadow" cx="80" cy="${GROUND + 1}" rx="${R(v.hw * 0.85 * shadowScale)}" ry="${R(4 * shadowScale)}"/>`
      : '') +
    `<g class="mira__float">` +
    `<g class="mira__lift" transform="translate(0 ${-lift})">` +
    legsBack.map((l) => legMarkup(l, pose, motion, tubeLegs)).join('') +
    legsFront.map((l) => legMarkup(l, pose, motion, tubeLegs)).join('') +
    `<g class="mira__torso" data-joint="pelvis" data-origin="${PELVIS.join(' ')}" transform="rotate(${tilt} ${PELVIS.join(' ')})">` +
    torso +
    `</g></g></g>` +
    (pose.propsFree ?? '') +
    `</g>`
  );
}

/** Placement of a figure in scene space: ground centre (80 | 151) lands on (x | y). */
export interface Placement {
  x: number;
  y: number;
  scale: number;
  flip?: boolean;
}

export function placeTransform({ x, y, scale, flip = false }: Placement) {
  const sx = flip ? -scale : scale;
  return `translate(${R(x - 80 * sx)} ${R(y - GROUND * scale)}) scale(${R(sx * 1000) / 1000} ${R(scale * 1000) / 1000})`;
}

/** Figure space → scene space. */
export function toScene(p: Placement, [fx, fy]: Point): Point {
  const sx = p.flip ? -p.scale : p.scale;
  return [R(p.x + (fx - 80) * sx), R(p.y + (fy - GROUND) * p.scale)];
}

/** Scene space → figure space. */
export function toFigure(p: Placement, [x, y]: Point): Point {
  const sx = p.flip ? -p.scale : p.scale;
  return [R(80 + (x - p.x) / sx), R(GROUND + (y - p.y) / p.scale)];
}

/**
 * Places a figure. Line weights are given in screen px (scene units) and converted to figure
 * units, so every figure draws the same 1.75 px monoline at its display size.
 */
export function place(p: Placement, figure: FigureOptions, line = 1.75) {
  const stroke = R(line / p.scale);
  const detail = R((line * 0.8) / p.scale);
  return (
    `<g class="art__figure" transform="${placeTransform(p)}" style="--mira-stroke:${stroke}px;--mira-detail:${detail}px">` +
    mira(figure) +
    `</g>`
  );
}

/** Shared shapes. Rendered once per document (sprite) or once per standalone SVG (sheet). */
export const spriteDefs =
  (Object.entries(views) as [View, ViewDef][])
    .map(
      ([name, v]) =>
        `<path id="mira-shape-body-${name}" d="${bodyPath(v.hw)}"/>` +
        `<path id="mira-shape-chest-${name}" d="${chestPath(v.chest)}"/>`,
    )
    .join('') +
  `<circle id="mira-shape-hand" cx="0" cy="0" r="${HAND_R}"/>` +
  `<circle id="mira-shape-joint" cx="0" cy="0" r="3.6"/>` +
  `<ellipse id="mira-shape-foot" cx="0" cy="0" rx="9.5" ry="5.5"/>` +
  `<path id="mira-shape-sparkle" d="M0 -8Q1.2 -1.2 8 0Q1.2 1.2 0 8Q-1.2 1.2 -8 0Q-1.2 -1.2 0 -8Z"/>` +
  `<clipPath id="mira-clip-head" clipPathUnits="userSpaceOnUse"><rect x="10" y="0" width="140" height="102"/></clipPath>`;

export const spriteIds = [...spriteDefs.matchAll(/id="([^"]+)"/g)].map((m) => m[1] as string);
