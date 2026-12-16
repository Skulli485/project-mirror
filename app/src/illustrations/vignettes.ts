// S6 vignettes A-IMG-01…10 (ILLUSTRATION_SPECIFICATIONS §2), composed from the approved Mira rig.
// Each vignette is an inline SVG in its measured display size (viewBox = CSS px), decorative and
// aria-hidden. Colours come from CSS custom properties mapped to the site tokens
// (styles/illustrations.css), so one SVG serves both themes. Motion layers (`art__fx--*`, rig
// `mira__motion--*`) carry no transform attribute; CSS animates them while the vignette is in view
// (data-art-active, illustration controller) and never under reduced motion.
// No ids are emitted here: shared shapes come from the page sprite (MiraSprite.astro).
import {
  type Placement,
  type Pose,
  type Point,
  handPoint,
  ik,
  place,
  R,
  toFigure,
  toScene,
  views,
} from './mira-rig.ts';

export interface Vignette {
  /** Asset id (traceability). */
  asset: string;
  slug: string;
  width: number;
  height: number;
  /** Inner SVG markup. */
  body: string;
}

const f = (n: number) => R(n);
const pts = (list: readonly Point[]) => list.map(([x, y]) => `${f(x)} ${f(y)}`).join(' ');

/** IK in scene space: shoulder of the given arm → scene target. Respects flip and torso tilt 0. */
function reach(
  p: Placement,
  view: 'front' | 'threequarter' | 'side',
  side: 'left' | 'right' | 'near',
  target: Point,
  bend: number,
) {
  const arm = views[view].arms.find((a) => a.side === side);
  if (!arm) throw new Error(`no arm ${side}`);
  return ik([arm.sx, arm.sy], toFigure(p, target), bend);
}

/** Generic task card in scene units. */
function card(x: number, y: number, w: number, h: number, rotate = 0, cls = '') {
  const lineY = y + h * 0.42;
  const line2 = y + h * 0.72;
  const sq = Math.max(2.5, h * 0.24);
  return (
    `<g class="art__card ${cls}"${rotate ? ` transform="rotate(${rotate} ${f(x + w / 2)} ${f(y + h / 2)})"` : ''}>` +
    `<rect class="art__shape" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(3, h * 0.2))}"/>` +
    `<rect class="art__accent2" x="${f(x + w * 0.14)}" y="${f(lineY - sq / 2)}" width="${f(sq)}" height="${f(sq)}" rx="0.8"/>` +
    `<line class="art__line art__line--detail" x1="${f(x + w * 0.14 + sq + 2)}" y1="${f(lineY)}" x2="${f(x + w * 0.84)}" y2="${f(lineY)}"/>` +
    `<line class="art__line art__line--detail" x1="${f(x + w * 0.14)}" y1="${f(line2)}" x2="${f(x + w * 0.66)}" y2="${f(line2)}"/>` +
    `</g>`
  );
}

/** Gear outline with n teeth (own geometry). */
function gearPath(cx: number, cy: number, r: number, teeth: number, depth: number) {
  const steps = teeth * 4;
  const out: Point[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = i % 4 < 2 ? r + depth : r;
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return `M${pts(out)}Z`;
}

function sparkle(x: number, y: number, size: number, cls = 'art__accent2') {
  return `<use class="${cls}" href="#mira-shape-sparkle" transform="translate(${f(x)} ${f(y)}) scale(${f(size / 16)})"/>`;
}

// ---------------------------------------------------------------------------------------------
// ILL-01 · A-IMG-01 · Hero: Mira peeks over the top edge of the primary CTA and waves.
// ---------------------------------------------------------------------------------------------
function hero(): Vignette {
  const p: Placement = { x: 20, y: 68, scale: 0.37 };
  const pose: Pose = {
    name: 'wave',
    antenna: 6,
    right: { s: -148, e: -28 },
    left: { s: 10, e: -4 },
  };
  return {
    asset: 'A-IMG-01',
    slug: 'hero',
    width: 43,
    height: 58,
    body: place(p, { view: 'front', pose, expression: 'curious', motion: ['forearm-right'] }),
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-02 · A-IMG-02 · Import: Mira pulls a small wagon of cards in from the right; one card drops.
// ---------------------------------------------------------------------------------------------
function importScene(): Vignette {
  const p: Placement = { x: 32, y: 69, scale: 0.42, flip: true };
  const handle: Point = [44.5, 52.5];
  const near = reach(p, 'side', 'near', handle, -1);
  const pose: Pose = { name: 'pull', tilt: 9, near, legs: { near: -12, far: 10 } };
  const wheel = (cx: number) =>
    `<g class="art__wheel">` +
    `<circle class="art__shape" cx="${cx}" cy="62" r="6.5"/>` +
    `<g class="art__fx art__fx--spin"><line class="art__line art__line--detail" x1="${cx - 4}" y1="62" x2="${cx + 4}" y2="62"/>` +
    `<line class="art__line art__line--detail" x1="${cx}" y1="58" x2="${cx}" y2="66"/></g></g>`;
  const wagon =
    `<g class="art__prop art__prop--wagon">` +
    `<line class="art__line" x1="74" y1="53" x2="${handle[0]}" y2="${handle[1]}"/>` +
    card(78, 30, 24, 16, -8) +
    card(96, 27, 24, 16, 6) +
    card(86, 36, 26, 15, -2) +
    `<path class="art__shape" d="M72 45H126L122 60H76Z"/>` +
    `<line class="art__line art__line--detail" x1="80" y1="52" x2="118" y2="52"/>` +
    wheel(84) +
    wheel(114) +
    `</g>` +
    `<g class="art__fx art__fx--drop">${card(130, 57, 19, 11, 14)}</g>`;
  return {
    asset: 'A-IMG-02',
    slug: 'import',
    width: 153,
    height: 71,
    body:
      wagon +
      place(p, { view: 'side', pose, expression: 'effort', motion: ['leg-near', 'leg-far'] }),
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-03 · A-IMG-03 · Teams: two Miras high-five.
// ---------------------------------------------------------------------------------------------
function teams(): Vignette {
  const meet: Point = [28, 15.5];
  const left: Placement = { x: 14, y: 37, scale: 0.25 };
  const right: Placement = { x: 42, y: 37, scale: 0.25, flip: true };
  // Both figures in front view; the right figure is mirrored, so its local right arm is the inner one.
  const poseFor = (pl: Placement): Pose => ({
    name: 'high-five',
    tilt: 6,
    right: reach(pl, 'front', 'right', meet, -1),
    left: { s: 20, e: -10 },
  });
  const fig = (pl: Placement) =>
    place(
      pl,
      { view: 'front', pose: poseFor(pl), expression: 'happy', small: true, motion: ['arm-right'] },
      1.6,
    );
  return {
    asset: 'A-IMG-03',
    slug: 'teams',
    width: 56,
    height: 39,
    body:
      fig(left) +
      fig(right) +
      `<g class="art__fx art__fx--pop">${sparkle(meet[0], meet[1] - 9, 8)}</g>`,
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-04 · A-IMG-04 · Integrate: Mira plugs two cable ends together; a spark flies.
// ---------------------------------------------------------------------------------------------
function integrate(): Vignette {
  const p: Placement = { x: 56, y: 114, scale: 0.55 };
  const hand: Point = [95, 88];
  const belly: Point = toScene(p, [70, 112]);
  const pose: Pose = {
    name: 'plug',
    tilt: 4,
    right: reach(p, 'front', 'right', hand, -1),
    left: reach(p, 'front', 'left', belly, 1),
  };
  const [hx, hy] = hand;
  const join = hx + 11;
  const crate =
    `<g class="art__prop art__prop--crate">` +
    `<rect class="art__shape" x="102" y="94" width="30" height="20" rx="2.5"/>` +
    `<line class="art__line art__line--detail" x1="107" y1="104" x2="127" y2="104"/></g>`;
  const cableBack = `<path class="art__line art__line--cable" d="M${f(hx - 3)} ${f(hy + 1)}C${f(hx - 16)} ${f(hy + 6)} ${f(belly[0] + 6)} ${f(belly[1] - 4)} ${f(belly[0])} ${f(belly[1])}S${f(belly[0] - 26)} 112 ${f(belly[0] - 34)} 113S8 113 0 112.5"/>`;
  const socketCable = `<path class="art__line art__line--cable" d="M${f(join + 9)} ${f(hy)}C${f(join + 22)} ${f(hy)} 140 ${f(hy - 2)} 140 ${f(hy + 10)}S146 113 152 113"/>`;
  const plug =
    `<g class="art__prop art__prop--plug">` +
    `<line class="art__line art__line--detail" x1="${f(join - 2)}" y1="${f(hy - 1.8)}" x2="${f(join + 1)}" y2="${f(hy - 1.8)}"/>` +
    `<line class="art__line art__line--detail" x1="${f(join - 2)}" y1="${f(hy + 1.8)}" x2="${f(join + 1)}" y2="${f(hy + 1.8)}"/>` +
    `<rect class="art__shape" x="${f(hx - 3)}" y="${f(hy - 4)}" width="${f(join - 2 - (hx - 3))}" height="8" rx="2"/>` +
    `<rect class="art__accent2 art__outlined" x="${f(join + 1)}" y="${f(hy - 4.5)}" width="8" height="9" rx="2"/>` +
    `</g>`;
  const spark =
    `<g class="art__fx art__fx--spark">` +
    sparkle(join, hy - 13, 12) +
    `<line class="art__line art__line--accent" x1="${f(join - 10)}" y1="${f(hy - 15)}" x2="${f(join - 6.5)}" y2="${f(hy - 12)}"/>` +
    `<line class="art__line art__line--accent" x1="${f(join + 10)}" y1="${f(hy - 15)}" x2="${f(join + 6.5)}" y2="${f(hy - 12)}"/>` +
    `<line class="art__line art__line--accent" x1="${f(join)}" y1="${f(hy - 26)}" x2="${f(join)}" y2="${f(hy - 22.5)}"/>` +
    `</g>`;
  return {
    asset: 'A-IMG-04',
    slug: 'integrate',
    width: 152,
    height: 120,
    body:
      cableBack +
      crate +
      socketCable +
      place(p, { view: 'front', pose, expression: 'focused' }) +
      plug +
      spark,
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-05 · A-IMG-05 · Run: Mira lounges in a deck chair with a cup; a gear keeps turning.
// ---------------------------------------------------------------------------------------------
function run(): Vignette {
  const s = 0.4;
  const seat: Point = [38, 80];
  const p: Placement = { x: seat[0], y: seat[1] + (151 - 128) * s, scale: s };
  const tilt = -26;
  const cupLocal: Point = [101, 99];
  const pose: Pose = {
    name: 'lounge',
    tilt,
    legs: { left: -78, right: -72 },
    left: ik([46, 92], cupLocal, 1),
    propsFront:
      `<g transform="rotate(${-tilt} ${cupLocal[0]} ${cupLocal[1]})">` +
      `<path class="mira__card" d="M${cupLocal[0] - 1} ${cupLocal[1] - 13}h13v10a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5Z"/>` +
      `<path class="mira__limb" d="M${cupLocal[0] + 12} ${cupLocal[1] - 10}a3.5 3.5 0 0 1 0 7"/></g>`,
  };
  const cupScene = toScene(p, [cupLocal[0] + 4, cupLocal[1] - 16]);
  const chair =
    `<g class="art__prop art__prop--chair">` +
    `<path class="art__shape art__fabric" d="M10 44Q18 70 30 86L64 84Q60 80 58 78L34 79Q22 62 18 42Z"/>` +
    `<line class="art__line" x1="13" y1="42" x2="40" y2="98"/>` +
    `<line class="art__line" x1="66" y1="98" x2="50" y2="80"/>` +
    `<line class="art__line" x1="28" y1="88" x2="64" y2="86"/>` +
    `<line class="art__line" x1="4" y1="98" x2="82" y2="98"/>` +
    `</g>`;
  const steam =
    `<g class="art__fx art__fx--steam">` +
    `<path class="art__line art__line--detail" d="M${f(cupScene[0] - 1.5)} ${f(cupScene[1])}q-2 -3 0 -6t0 -6"/>` +
    `<path class="art__line art__line--detail" d="M${f(cupScene[0] + 2.5)} ${f(cupScene[1] - 1)}q-2 -3 0 -6t0 -5"/>` +
    `</g>`;
  const gear =
    `<g class="art__prop art__prop--gear">` +
    `<g class="art__fx art__fx--gear"><path class="art__shape" d="${gearPath(70, 20, 9, 8, 3)}"/>` +
    `<circle class="art__accent2 art__outlined" cx="70" cy="20" r="3.2"/></g>` +
    `<g class="art__fx art__fx--gear-small"><path class="art__shape" d="${gearPath(55.5, 32.5, 4.6, 6, 2.2)}"/>` +
    `<circle class="art__ink" cx="55.5" cy="32.5" r="1.2"/></g>` +
    `</g>`;
  return {
    asset: 'A-IMG-05',
    slug: 'run',
    width: 86,
    height: 100,
    body:
      gear +
      chair +
      place(p, { view: 'threequarter', pose, expression: 'relaxed', shadow: false }) +
      steam,
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-06 · A-IMG-06 · Audience: three Miras sit on the dark rail, legs dangling; one has a flag.
// ---------------------------------------------------------------------------------------------
const RAIL_TOP = 44;
function audience(): Vignette {
  const s = 0.3;
  const y = RAIL_TOP + (151 - 130) * s;
  const a: Placement = { x: 21, y, scale: s };
  const b: Placement = { x: 58, y, scale: s };
  const c: Placement = { x: 95, y, scale: s, flip: true };
  const legsMotion = ['leg-left', 'leg-right'];
  const flagPose: Pose = { name: 'sit-flag', right: { s: -162, e: -12 }, left: { s: 14, e: -6 } };
  const hand = toScene(b, handPoint('front', 'right', flagPose));
  const flag =
    `<g class="art__prop art__prop--flag">` +
    `<line class="art__line" x1="${f(hand[0])}" y1="${f(hand[1] + 2)}" x2="${f(hand[0])}" y2="${f(hand[1] - 15)}"/>` +
    `<g class="art__fx art__fx--flag"><path class="art__accent art__outlined" d="M${f(hand[0])} ${f(hand[1] - 15)}l10 3.2-10 3.4Z"/></g>` +
    `</g>`;
  const sit = (
    pl: Placement,
    view: 'front' | 'threequarter',
    pose: Pose,
    expression: string,
    cls: string,
  ) =>
    place(
      pl,
      {
        view,
        pose,
        expression,
        small: true,
        shadow: false,
        tubeLegs: true,
        motion: legsMotion,
        className: cls,
      },
      1.6,
    );
  return {
    asset: 'A-IMG-06',
    slug: 'audience',
    width: 117,
    height: 51,
    body:
      sit(
        a,
        'threequarter',
        { name: 'sit', legs: { left: -8, right: 6 } },
        'talking',
        'art__sitter art__sitter--a',
      ) +
      sit(
        b,
        'front',
        { ...flagPose, legs: { left: 5, right: -5 } },
        'proud',
        'art__sitter art__sitter--b',
      ) +
      flag +
      sit(
        c,
        'threequarter',
        { name: 'sit', legs: { left: -6, right: 8 } },
        'happy',
        'art__sitter art__sitter--c',
      ),
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-07 · A-IMG-07 · Watcher: head and hands above the rail, looking through binoculars.
// ---------------------------------------------------------------------------------------------
function watcher(): Vignette {
  const s = 0.36;
  const p: Placement = { x: 24, y: 42 + (151 - 102) * s, scale: s };
  const lens = (cx: number) =>
    `<rect class="mira__card" x="${cx - 9}" y="56" width="18" height="21" rx="6"/>` +
    `<circle class="mira__card" cx="${cx}" cy="67" r="8"/>` +
    `<g class="mira__eye-blink"><ellipse class="mira__pupil" cx="${cx + 0.5}" cy="67" rx="3.4" ry="4.6"/></g>` +
    `<path class="art__fx art__fx--glint mira__catchlight-line" d="M${cx - 4.5} 64.5l2.6-2.6"/>`;
  const pose: Pose = {
    name: 'binoculars',
    left: ik([41, 92], [52, 73], 1),
    right: ik([119, 92], [108, 73], -1),
    propsBehindArms:
      `<g class="art__prop art__prop--binoculars">${lens(66)}${lens(94)}` +
      `<rect class="mira__card" x="74" y="61" width="12" height="10" rx="3"/></g>`,
  };
  return {
    asset: 'A-IMG-07',
    slug: 'watcher',
    width: 48,
    height: 42,
    body: place(
      p,
      {
        view: 'front',
        pose,
        expression: 'attentive',
        shadow: false,
        small: true,
        className: 'mira--clip-head',
      },
      1.6,
    ),
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-08 · A-IMG-08 · Manage: Mira on a small step ladder pins a flag onto a target.
// ---------------------------------------------------------------------------------------------
function manage(): Vignette {
  const p: Placement = { x: 41, y: 55, scale: 0.34 };
  const target: Point = [80, 40];
  const stickTop: Point = [62, 22];
  const grip: Point = [
    R(stickTop[0] + (target[0] - stickTop[0]) * 0.32),
    R(stickTop[1] + (target[1] - stickTop[1]) * 0.32),
  ];
  const pose: Pose = {
    name: 'pin',
    tilt: 5,
    right: reach(p, 'front', 'right', grip, -1),
    left: { s: 24, e: -18 },
  };
  const board =
    `<g class="art__prop art__prop--target">` +
    `<line class="art__line" x1="${target[0]}" y1="${target[1] + 15}" x2="${target[0]}" y2="94"/>` +
    `<line class="art__line" x1="${target[0] - 8}" y1="94" x2="${target[0] + 8}" y2="94"/>` +
    `<circle class="art__shape" cx="${target[0]}" cy="${target[1]}" r="15.5"/>` +
    `<circle class="art__line" cx="${target[0]}" cy="${target[1]}" r="9.5"/>` +
    `<circle class="art__accent art__outlined" cx="${target[0]}" cy="${target[1]}" r="4"/>` +
    `</g>`;
  const ladder =
    `<g class="art__prop art__prop--ladder">` +
    `<line class="art__line" x1="22" y1="94" x2="33" y2="56"/>` +
    `<line class="art__line" x1="58" y1="94" x2="48" y2="56"/>` +
    `<line class="art__line" x1="26.5" y1="79" x2="53.5" y2="79"/>` +
    `<line class="art__line" x1="29.5" y1="68" x2="50.5" y2="68"/>` +
    `<rect class="art__shape" x="29" y="53.5" width="24" height="4" rx="1.5"/>` +
    `</g>`;
  const flag =
    `<g class="art__prop art__prop--pin">` +
    `<line class="art__line" x1="${stickTop[0]}" y1="${stickTop[1]}" x2="${target[0]}" y2="${target[1]}"/>` +
    `<g class="art__fx art__fx--flag"><path class="art__accent art__outlined" d="M${stickTop[0]} ${stickTop[1]}l-1 -11 9.5 3.6Z"/></g>` +
    `</g>`;
  return {
    asset: 'A-IMG-08',
    slug: 'manage',
    width: 99,
    height: 96,
    body:
      board +
      ladder +
      flag +
      place(p, { view: 'front', pose, expression: 'proud', shadow: false, motion: ['arm-right'] }),
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-09 · A-IMG-09 · Reviews: Mira lifts a small trophy.
// ---------------------------------------------------------------------------------------------
function trophy(): Vignette {
  const p: Placement = { x: 16.5, y: 54, scale: 0.3 };
  const pose: Pose = {
    name: 'trophy',
    right: { s: -158, e: -10 },
    left: { s: 150, e: 16 },
    antenna: 6,
  };
  const [hx, hy] = toScene(p, handPoint('front', 'right', pose));
  const top = hy - 19;
  const cup =
    `<g class="art__prop art__prop--trophy">` +
    `<path class="art__line" d="M${f(hx - 5.5)} ${f(top + 3)}h-2.6a2.8 2.8 0 0 0 2.8 5M${f(hx + 5.5)} ${f(top + 3)}h2.6a2.8 2.8 0 0 1-2.8 5"/>` +
    `<path class="art__accent2 art__outlined" d="M${f(hx - 6)} ${f(top)}h12v5a6 6 0 0 1-12 0Z"/>` +
    `<line class="art__line" x1="${f(hx)}" y1="${f(top + 11)}" x2="${f(hx)}" y2="${f(top + 14.5)}"/>` +
    `<rect class="art__shape" x="${f(hx - 4.5)}" y="${f(top + 14.5)}" width="9" height="3.2" rx="1"/>` +
    `<path class="art__fx art__fx--glint art__line art__line--glint" d="M${f(hx - 3.2)} ${f(top + 2)}v3.4"/>` +
    `</g>`;
  return {
    asset: 'A-IMG-09',
    slug: 'trophy',
    width: 47,
    height: 56,
    body:
      place(p, { view: 'front', pose, expression: 'proud', small: true }, 1.6) +
      cup +
      `<g class="art__fx art__fx--pop">${sparkle(hx + 9.5, top - 1, 7)}</g>`,
  };
}

// ---------------------------------------------------------------------------------------------
// ILL-10 · A-IMG-10 · Changelog: Mira calls through a megaphone; three sound arcs.
// ---------------------------------------------------------------------------------------------
function megaphone(): Vignette {
  const p: Placement = { x: 14, y: 41, scale: 0.26 };
  const pose: Pose = {
    name: 'megaphone',
    left: ik([46, 92], [106, 97], 1),
    propsFront:
      `<g class="art__prop art__prop--megaphone">` +
      `<path class="mira__card" d="M88 80L96 79L128 66L128 104L96 90L88 89Z"/>` +
      `<line class="mira__limb" x1="104" y1="90" x2="106" y2="98"/></g>`,
  };
  const [mx, my] = toScene(p, [128, 85]);
  const arc = (r: number, i: number) =>
    `<path class="art__line art__fx art__fx--wave art__fx--wave-${i}" d="M${f(mx + r * 0.5)} ${f(my - r)}A${r} ${r} 0 0 1 ${f(mx + r * 0.5)} ${f(my + r)}"/>`;
  return {
    asset: 'A-IMG-10',
    slug: 'megaphone',
    width: 49,
    height: 42,
    body:
      place(p, { view: 'threequarter', pose, expression: 'excited', small: true }, 1.6) +
      `<g class="art__waves">${arc(5, 1)}${arc(9, 2)}${arc(13, 3)}</g>`,
  };
}

export const vignettes = {
  hero: hero(),
  import: importScene(),
  teams: teams(),
  integrate: integrate(),
  run: run(),
  audience: audience(),
  watcher: watcher(),
  manage: manage(),
  trophy: trophy(),
  megaphone: megaphone(),
} as const;

export type VignetteName = keyof typeof vignettes;
