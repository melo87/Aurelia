// Anatomia da Aurelia · the geometry. One pure function of the pose: how far apart the structure is (`apart`,
// 0 assembled → 1 exploded). Camera and solids come from the Anatomy kit; every colour comes from the
// design-system tokens (see Anatomy.tsx). World units: x and y on the floor, z up.
//
// What the structure says, top to bottom:
//   1. Three perspectives (Inbox, Timeline, Kanban): the same cases ordered by priority, time and state.
//      One item in each is the same case, and the three projection lines meet on it.
//   2. The Aurelia synthesis: a transversal beam the three lines cross on their way down.
//   3. The case: one shared core, the four tabs of Detalhes do caso stacked as layers.
//   4. The cycle on the floor: Entender, Intervir, Continuar. The concierge holds the front half, the Aurelia the
//      back half, behind the case; a new exception brings the case back to the front.
import {
  fitProjection, iso, onTop, pathOf, slabOf, cylinder, circleRing,
  type Flat, type Plane, type Point3, type Projection, type SolidPaths,
} from './iso-kit';

export const W = 1120;
export const H = 760;

export type Ink = 'paper' | 'ai' | 'brand';

export interface Solid { key: string; paths: SolidPaths; ink: Ink; group: Group; o?: number }
export interface Mark { key: string; d: string; kind: 'line' | 'fill' | 'brandfill' | 'aifill' | 'brandline' | 'ailine' | 'soft' | 'inkline' | 'warnline' | 'aiplane' | 'ringai' | 'ringbrand' | 'proj'; group: Group; o?: number }
export type Group = 'views' | 'beam' | 'core' | 'cycle';

const ZV = [170, 262];     // perspectives (assembled, apart)
const ZB = [112, 200];      // synthesis beam
const CORE_BASE = 0;
const LAYER_GAP = [11, 40];
const LAYER_H = 5;
const RING_R = 196;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const VIEWS = [
  { id: 'inbox', name: 'Inbox', axis: 'prioridade', c: [-168, 168] as Plane },
  { id: 'timeline', name: 'Timeline', axis: 'tempo', c: [0, 0] as Plane },
  { id: 'kanban', name: 'Kanban', axis: 'estado', c: [168, -168] as Plane },
] as const;

export const LAYERS = ['Comunicação', 'Intervenção', 'Atividades', 'Contexto'] as const; // bottom → top

// Cycle on the floor: angle of each station (world xy). θ decreases along the cycle.
export const STATIONS = [
  { id: 'entender', name: 'Entender', deg: 135, who: 'brand' as Ink },
  { id: 'intervir', name: 'Intervir', deg: 45, who: 'brand' as Ink },
  { id: 'continuar', name: 'Continuar', deg: -45, who: 'ai' as Ink },
];

// One fixed camera for every pose, so nothing rescales while it moves.
export const P: Projection = (() => {
  const pts: Point3[] = [];
  for (const v of VIEWS) for (const [dx, dy] of [[-64, -64], [64, 64], [-64, 64], [64, -64]]) pts.push([v.c[0] + dx, v.c[1] + dy, ZV[1] + 4]);
  for (const a of [0, 90, 180, 270]) pts.push([RING_R * Math.cos((a * Math.PI) / 180) * 1.12, RING_R * Math.sin((a * Math.PI) / 180) * 1.12, -46]);
  return fitProjection(pts, W, H, { pad: 44, headroom: 70 });
})();

export const at = (p: Point3): Flat => iso(p, P);

const panelPlan = (c: Plane, s = 60) => ({ x: c[0] - s, y: c[1] - s, w: s * 2, d: s * 2, r: 7 });

// Local frame of a panel, laid along the screen: u runs left→right on screen, v runs back→front.
// u = (1,-1)/√2 · v = (1,1)/√2 in world xy.
// content on a plane follows the plane's own edges (true axonometric): u along world x, v along world y
const uv = (c: Plane, u: number, v: number): Plane => [c[0] + u, c[1] + v];
const rectUV = (c: Plane, u0: number, v0: number, u1: number, v1: number): Plane[] => [uv(c, u0, v0), uv(c, u1, v0), uv(c, u1, v1), uv(c, u0, v1)];

export interface Scene {
  solids: Solid[];
  marks: Mark[];
  // anchors for annotations (screen space)
  viewLabel: Flat[];
  viewHit: Flat[];          // the highlighted case in each perspective
  caseHit: Flat;            // where the three lines land
  beamNodes: Flat[];
  beamLabel: Flat;
  layerAnchor: Flat[];      // right edge of each layer
  stationAt: Flat[];
  ringBack: string; ringFront: string; ringBackInner: string;
  ringPoint: (deg: number) => Flat;
  zTopCore: number;
}

export function scene(apart: number): Scene {
  const solids: Solid[] = [];
  const marks: Mark[] = [];
  // painter's bands: floor, ring behind, core, ring in front, stations, beam, projection lines, perspectives
  let band = 0, seq = 0;
  const S = (x: Solid): void => { solids.push({ ...x, o: band * 10000 + seq++ }); };
  const M = (x: Mark): void => { marks.push({ ...x, o: band * 10000 + seq++ }); };
  const zv = lerp(ZV[0], ZV[1], apart);
  const zb = lerp(ZB[0], ZB[1], apart);
  const gap = lerp(LAYER_GAP[0], LAYER_GAP[1], apart);

  // ── Cycle on the floor (drawn first: everything stands on it) ──
  const ringPts = (r: number, from: number, to: number, n = 60): Plane[] =>
    Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
  const ringBack = onTop(ringPts(RING_R, -45, -225), 0, P);          // Aurelia: Continuar → behind the case → Entender
  const ringBackInner = onTop(ringPts(RING_R - 9, -45, -225), 0, P);
  const ringFront = onTop(ringPts(RING_R, 135, -45), 0, P);          // concierge: Entender → Intervir → Continuar
  band = 0;
  M({ key: 'floor', d: onTop(circleRing(0, 0, RING_R + 34, 96), -0.5, P, true), kind: 'soft', group: 'cycle' });

  band = 1;
  M({ key: 'ring-back', d: ringBack, kind: 'ringai', group: 'cycle' });
  band = 2;
  // ── Core: plinth + four layers (the tabs of Detalhes do caso) ──
  const base = { x: -104, y: -104, w: 208, d: 208, r: 8 };
  S({ key: 'plinth', paths: slabOf(base, CORE_BASE, 9, P, 8, 1.2), ink: 'paper', group: 'core' });
  const layerZ = (i: number) => CORE_BASE + 9 + 6 + i * gap;
  const lp = { x: -94, y: -94, w: 188, d: 188, r: 6 };
  const layerAnchor: Flat[] = [];
  LAYERS.forEach((name, i) => {
    const z = layerZ(i);
    S({ key: `layer-${name}`, paths: slabOf(lp, z, LAYER_H, P, 8, 1), ink: 'paper', group: 'core' });
    const top = z + LAYER_H;
    const c: Plane = [0, 0];
    // Each layer borrows the shape of its real tab, so the four read apart at a glance.
    // Lower layers show mostly their front half (high x + y), so what identifies them sits there.
    if (name === 'Contexto') {
      // the case header, then properties in two columns (key · value); one value comes from the synthesis
      M({ key: 'ctx-head-f', d: onTop(rectUV(c, -74, -74, 74, -46), top, P, true), kind: 'fill', group: 'core' });
      M({ key: 'ctx-head', d: onTop(rectUV(c, -74, -74, 74, -46), top, P, true), kind: 'brandline', group: 'core' });
      M({ key: 'ctx-title', d: onTop([uv(c, -62, -60), uv(c, 10, -60)], top, P), kind: 'inkline', group: 'core' });
      for (let r = 0; r < 5; r++) {
        const v = -28 + r * 22;
        M({ key: `ctx-k${r}`, d: onTop([uv(c, -66, v), uv(c, -30, v)], top, P), kind: 'line', group: 'core' });
        M({ key: `ctx-v${r}`, d: onTop([uv(c, -14, v), uv(c, r === 1 ? 30 : r === 3 ? 44 : 62, v)], top, P), kind: r === 2 ? 'ailine' : 'inkline', group: 'core' });
      }
    } else if (name === 'Atividades') {
      // a feed: who did what, in order. Iris dots are the Aurelia, the ink dot is the concierge.
      M({ key: 'act-rail', d: onTop([uv(c, -10, -70), uv(c, -10, 76)], top, P), kind: 'line', group: 'core' });
      for (let r = 0; r < 6; r++) {
        const v = -60 + r * 27;
        const sofia = r === 4;
        M({ key: `act-d${r}`, d: onTop(circleRing(...uv(c, -10, v), 5, 18), top, P, true), kind: sofia ? 'brandfill' : 'aifill', group: 'core' });
        M({ key: `act-l${r}`, d: onTop([uv(c, 4, v), uv(c, 40 + (r % 3) * 14, v)], top, P), kind: 'inkline', group: 'core' });
        M({ key: `act-t${r}`, d: onTop([uv(c, -44, v), uv(c, -26, v)], top, P), kind: 'line', group: 'core' });
      }
    } else if (name === 'Intervenção') {
      // alternatives read against the guest's conditions: a grid of ✓ and ✕ (the diagonal of the dilemma),
      // and under it the approach the concierge chooses
      const cols = [0, 40], rows = [-40, -16, 8];
      M({ key: 'int-grid', d: onTop(rectUV(c, -70, -56, 70, 22), top, P, true), kind: 'line', group: 'core' });
      for (const v of rows) M({ key: `int-k${v}`, d: onTop([uv(c, -60, v), uv(c, -22, v)], top, P), kind: 'line', group: 'core' });
      rows.forEach((v, ri) => cols.forEach((u, ci) => {
        const ok = !((ri === 0 && ci === 0) || (ri === 1 && ci === 1));
        const at0 = uv(c, u + 12, v);
        const mark: Plane[] = ok
          ? [[at0[0] - 4, at0[1]], [at0[0] - 1, at0[1] + 3.5], [at0[0] + 5, at0[1] - 4]]
          : [[at0[0] - 3.5, at0[1] - 3.5], [at0[0] + 3.5, at0[1] + 3.5]];
        M({ key: `int-m${ri}${ci}`, d: onTop(mark, top, P), kind: ok ? 'inkline' : 'warnline', group: 'core' });
        if (!ok) M({ key: `int-x${ri}${ci}`, d: onTop([[at0[0] + 3.5, at0[1] - 3.5], [at0[0] - 3.5, at0[1] + 3.5]], top, P), kind: 'warnline', group: 'core' });
      }));
      M({ key: 'int-how-f', d: onTop(rectUV(c, -70, 36, 70, 74), top, P, true), kind: 'fill', group: 'core' });
      M({ key: 'int-how', d: onTop(rectUV(c, -70, 36, 70, 74), top, P, true), kind: 'brandline', group: 'core' });
      M({ key: 'int-how-l', d: onTop([uv(c, -58, 55), uv(c, 30, 55)], top, P), kind: 'inkline', group: 'core' });
    } else {
      // the message: intent on the left (approach), the draft on the right (the Aurelia's lines in iris,
      // the concierge's edit in ink), and the send button only she presses
      for (let r = 0; r < 3; r++) {
        const v = -60 + r * 22;
        M({ key: `msg-a${r}`, d: onTop(rectUV(c, -76, v - 8, -36, v + 8), top, P, true), kind: r === 1 ? 'brandline' : 'line', group: 'core' });
      }
      M({ key: 'msg-box', d: onTop(rectUV(c, -24, -70, 76, 52), top, P, true), kind: 'line', group: 'core' });
      for (let r = 0; r < 5; r++) {
        const v = -54 + r * 20;
        M({ key: `msg-l${r}`, d: onTop([uv(c, -14, v), uv(c, r === 4 ? 24 : 64, v)], top, P), kind: r === 2 ? 'inkline' : 'ailine', group: 'core' });
      }
      M({ key: 'msg-send', d: onTop(rectUV(c, 36, 62, 76, 78), top, P, true), kind: 'brandfill', group: 'core' });
    }
    // right corner of the layer (screen right = world (+x, -y))
    layerAnchor.push(at([94 * 1.0, -94 * 1.0, z + LAYER_H / 2]));
  });
  const zTopCore = layerZ(LAYERS.length - 1) + LAYER_H;
  // the case: where every perspective lands (centre of the Contexto header)
  const caseHitW: Point3 = [...uv([0, 0], 0, -60), zTopCore] as Point3;

  band = 3;
  M({ key: 'ring-front', d: ringFront, kind: 'ringbrand', group: 'cycle' });
  // ── Synthesis beam (transversal, iris) ──
  band = 5;
  // a plane, not a slab: an outlined field at its own height that every path down to the case crosses
  const sp = 118;
  M({ key: 'beam', d: onTop([[-sp, -sp], [sp, -sp], [sp, sp], [-sp, sp]], zb, P, true), kind: 'aiplane', group: 'beam' });
  for (const [x, y, dx, dy] of [[-sp, -sp, 1, 1], [sp, -sp, -1, 1], [sp, sp, -1, -1], [-sp, sp, 1, -1]] as const) {
    M({ key: `beam-c${x}${y}`, d: onTop([[x + dx * 18, y], [x, y], [x, y + dy * 18]], zb, P), kind: 'ailine', group: 'beam' });
  }

  // ── Perspectives ──
  const viewHitW: Point3[] = [];
  const viewLabel: Flat[] = [];
  band = 7;
  VIEWS.forEach((v) => {
    const plan = panelPlan(v.c);
    S({ key: `view-${v.id}`, paths: slabOf(plan, zv, 4, P, 8, 1), ink: 'paper', group: 'views' });
    const top = zv + 4;
    const c = v.c;
    if (v.id === 'inbox') {
      // rows ordered by priority: a dot, a title line, a meta line. Row 2 is the case.
      for (let r = 0; r < 5; r++) {
        const vv = -40 + r * 20;
        const hit = r === 1;
        if (hit) M({ key: 'ib-sel', d: onTop(rectUV(c, -50, vv - 8, 50, vv + 8), top, P, true), kind: 'soft', group: 'views' });
        M({ key: `ib-d${r}`, d: onTop(circleRing(...uv(c, -42, vv), 3, 14), top, P, true), kind: hit ? 'brandfill' : r === 0 ? 'line' : 'line', group: 'views' });
        M({ key: `ib-l${r}`, d: onTop([uv(c, -32, vv), uv(c, 14 - (r % 3) * 8, vv)], top, P), kind: hit ? 'brandline' : 'line', group: 'views' });
        M({ key: `ib-m${r}`, d: onTop([uv(c, 26, vv), uv(c, 42, vv)], top, P), kind: 'line', group: 'views' });
        if (hit) viewHitW.push([...uv(c, 0, vv), top] as Point3);
      }
    } else if (v.id === 'timeline') {
      // days as columns, stays as bars; the case's bar and its deadline marker
      for (let k = 0; k < 5; k++) {
        const u = -40 + k * 20;
        M({ key: `tl-c${k}`, d: onTop([uv(c, u, -48), uv(c, u, 48)], top, P), kind: 'soft', group: 'views' });
        M({ key: `tl-t${k}`, d: onTop([uv(c, u, -52), uv(c, u, -48)], top, P), kind: 'line', group: 'views' });
      }
      const bars: [number, number, number, boolean][] = [[-46, -6, -34, false], [-22, 34, -16, true], [-6, 46, 2, false], [-36, 10, 20, false], [8, 48, 38, false]];
      bars.forEach(([u0, u1, vv, hit], k) => {
        if (hit) M({ key: 'tl-sel', d: onTop(rectUV(c, u0, vv - 5, u1, vv + 5), top, P, true), kind: 'soft', group: 'views' });
        M({ key: `tl-b${k}`, d: onTop(rectUV(c, u0, vv - 5, u1, vv + 5), top, P, true), kind: hit ? 'brandline' : 'line', group: 'views' });
        if (hit) {
          M({ key: 'tl-dl', d: onTop(circleRing(...uv(c, u1, vv), 3, 14), top, P, true), kind: 'brandfill', group: 'views' });
          viewHitW.push([...uv(c, (u0 + u1) / 2, vv), top] as Point3);
        }
      });
    } else {
      // three state columns; the case is a card in "Precisa de você"
      for (let k = 0; k < 3; k++) {
        const u0 = -50 + k * 34;
        M({ key: `kb-h${k}`, d: onTop([uv(c, u0 + 2, -46), uv(c, u0 + 20, -46)], top, P), kind: 'line', group: 'views' });
        const count = [3, 2, 1][k]!;
        for (let r = 0; r < count; r++) {
          const v0 = -36 + r * 24;
          const hit = k === 0 && r === 1;
          if (hit) M({ key: 'kb-sel', d: onTop(rectUV(c, u0, v0, u0 + 30, v0 + 18), top, P, true), kind: 'soft', group: 'views' });
          M({ key: `kb-${k}${r}`, d: onTop(rectUV(c, u0, v0, u0 + 30, v0 + 18), top, P, true), kind: hit ? 'brandline' : 'line', group: 'views' });
          if (hit) M({ key: 'kb-dot', d: onTop(circleRing(...uv(c, u0 + 6, v0 + 6), 2.6, 14), top, P, true), kind: 'brandfill', group: 'views' });
          if (hit) viewHitW.push([...uv(c, u0 + 15, v0 + 9), top] as Point3);
        }
      }
    }
    viewLabel.push(at([c[0] - 60, c[1] - 60, top]));
  });

  // ── Projection lines: from the case in each perspective, through the beam, onto the case ──
  band = 6;
  const beamNodes: Flat[] = [];
  viewHitW.forEach((h, k) => {
    const from: Point3 = [h[0], h[1], h[2] - 4], to = caseHitW;
    const t = (from[2] - zb) / (from[2] - to[2]);
    const node: Point3 = [lerp(from[0], to[0], t), lerp(from[1], to[1], t), zb];
    beamNodes.push(at(node));
    M({ key: `proj-${k}`, d: pathOf([at(from), at(to)]), kind: 'proj', group: 'beam' });
  });

  // ── Stations on the ring ──
  band = 4;
  const stationAt: Flat[] = [];
  STATIONS.forEach((s) => {
    const a = (s.deg * Math.PI) / 180;
    const cx = RING_R * Math.cos(a), cy = RING_R * Math.sin(a);
    S({ key: `st-${s.id}`, paths: cylinder(cx, cy, 15, 0, 7, P, 36, 0.8), ink: s.who === 'ai' ? 'ai' : 'paper', group: 'cycle' });
    stationAt.push(at([cx, cy, 7]));
  });

  return {
    solids, marks, viewLabel,
    viewHit: viewHitW.map(at), caseHit: at(caseHitW), beamNodes,
    beamLabel: at([-118, 118, zb]),
    layerAnchor, stationAt, ringBack, ringFront, ringBackInner,
    ringPoint: (deg) => { const a = (deg * Math.PI) / 180; return at([RING_R * Math.cos(a), RING_R * Math.sin(a), 0]); },
    zTopCore,
  };
}

