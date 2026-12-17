// Radial layout for the Neural Integration Map — same maths as the original `lv`
// component (reference/bundle.pretty.js 17187+): a 1200×1200 field, cortex in the
// centre, four module hubs on a 320px ring, integrations fanned over 90° at 480/540px.
import { CATEGORIES, NEURAL_MODULES, NeuralApi } from './neural-map.data';

export const W = 1200;
export const H = 1200;
export const CX = W / 2;
export const CY = H / 2;
export const CORTEX_R = 90; // v
export const HUB_RING = 320; // m
export const HUB_D = 64; // h (hub diameter)
const NODE_R_IN = 480; // b
const NODE_R_OUT = 540; // z

export interface Hub {
  key: string;
  x: number;
  y: number;
  angle: number;
  color: string;
  glow: string;
  icon: string;
  name: string;
  short: string;
  /** cortex → hub synapse path */
  synapse: string;
  /** label position (outward from the hub) */
  lx: number;
  ly: number;
  dur: string;
}

export interface ApiNode extends NeuralApi {
  id: string;
  moduleKey: string;
  idx: number;
  x: number;
  y: number;
  angle: number;
  color: string;
  glow: string;
  /** hub → node link path */
  link: string;
  /** collision-aware label placement (see placeLabels) */
  tx: number;
  ty: number;
  anchor: 'start' | 'middle' | 'end';
  /** text actually drawn (may be shortened with an ellipsis; the full name is in a tooltip) */
  label: string;
  shortened: boolean;
}

export const MODULE_KEYS = Object.keys(NEURAL_MODULES);

const BASE: Record<string, number> = {
  p2p: -Math.PI / 2,
  tne: 0,
  loans: Math.PI / 2,
  claims: Math.PI,
};

/** original: L — cortex edge → hub edge, bowed sideways by 22px. */
function synapsePath(x: number, y: number): string {
  const dx = x - CX, dy = y - CY;
  const d = Math.sqrt(dx * dx + dy * dy);
  const r0 = CORTEX_R + 4, r1 = d - HUB_D / 2 - 4;
  const x0 = CX + (dx / d) * r0, y0 = CY + (dy / d) * r0;
  const x1 = CX + (dx / d) * r1, y1 = CY + (dy / d) * r1;
  const qx = (x0 + x1) / 2 + (-dy / d) * 22, qy = (y0 + y1) / 2 + (dx / d) * 22;
  return `M ${x0} ${y0} Q ${qx} ${qy} ${x1} ${y1}`;
}

/** original: O — hub edge → node, bowed outward by 14px. */
function linkPath(hx: number, hy: number, nx: number, ny: number): string {
  const dx = nx - hx, dy = ny - hy;
  const d = Math.sqrt(dx * dx + dy * dy);
  const r0 = HUB_D / 2 + 2, r1 = d - 18;
  const x0 = hx + (dx / d) * r0, y0 = hy + (dy / d) * r0;
  const x1 = hx + (dx / d) * r1, y1 = hy + (dy / d) * r1;
  const ox = hx - CX, oy = hy - CY;
  const od = Math.sqrt(ox * ox + oy * oy);
  const qx = (x0 + x1) / 2 + (ox / od) * 14, qy = (y0 + y1) / 2 + (oy / od) * 14;
  return `M ${x0} ${y0} Q ${qx} ${qy} ${x1} ${y1}`;
}

export const HUBS: Hub[] = MODULE_KEYS.map((key, i) => {
  const m = NEURAL_MODULES[key];
  const a = BASE[key];
  const x = CX + Math.round(Math.cos(a) * HUB_RING);
  const y = CY + Math.round(Math.sin(a) * HUB_RING);
  const lr = HUB_D / 2 + 32;
  return {
    key, x, y, angle: a, color: m.color, glow: m.glow, icon: m.icon,
    name: m.name, short: m.name.split(' · ')[0],
    synapse: synapsePath(x, y),
    lx: x + Math.cos(a) * lr,
    ly: y + Math.sin(a) * lr + (Math.abs(Math.sin(a)) > 0.5 ? (Math.sin(a) > 0 ? 14 : 0) : 6),
    dur: `${2.4 + i * 0.3}s`,
  };
});

export const NODES: Record<string, ApiNode[]> = {};
for (const hub of HUBS) {
  const apis = NEURAL_MODULES[hub.key].apis;
  const spread = Math.PI * 0.5;
  const start = hub.angle - spread / 2;
  const step = spread / Math.max(1, apis.length - 1);
  NODES[hub.key] = apis.map((api, i) => {
    const a = start + step * i;
    const r = i % 2 === 0 ? NODE_R_IN : NODE_R_OUT;
    const x = CX + r * Math.cos(a), y = CY + r * Math.sin(a);
    const cat = CATEGORIES[api.cat];
    const c = Math.cos(a), s = Math.sin(a);
    return {
      ...api, id: `${hub.key}-${i}`, moduleKey: hub.key, idx: i, x, y, angle: a,
      color: cat?.c ?? '#888', glow: cat?.glow ?? '#bbb',
      link: linkPath(hub.x, hub.y, x, y),
      tx: x + c * 24, ty: y + s * 24 + 5,
      anchor: Math.abs(c) < 0.3 ? 'middle' : c > 0 ? 'start' : 'end',
      label: api.n, shortened: false,
    };
  });
}
export const ALL_NODES: ApiNode[] = MODULE_KEYS.flatMap((k) => NODES[k]);

// ── Collision-aware label placement ──────────────────────────────────────────
// Each integration label tries a ranked list of spots (radially outward, beside the
// node, a little further out, above / below…) and takes the first one that does not
// overlap another label, a node, a hub, a hub title or the cortex. Labels that cannot
// fit anywhere are shortened with an ellipsis (full name stays in the tooltip).
export const LABEL_FS = 15; // user units (≈10px on screen at the usual canvas size)
export const HUB_LABEL_FS = 17;
/** The SVG viewBox — labels must stay inside it. */
export const VIEW = { x: -190, y: -16, w: 1580, h: 1232 };

interface Box { x0: number; y0: number; x1: number; y1: number }
type Anchor = 'start' | 'middle' | 'end';

function textWidth(s: string, fs = LABEL_FS): number {
  let w = 0;
  for (const ch of s) {
    if (/[A-Z&@%]/.test(ch)) w += /[IJ]/.test(ch) ? 0.3 : /[MW]/.test(ch) ? 0.84 : 0.66;
    else if (/[ilj.,'|/()\-\s:;!]/.test(ch)) w += 0.3;
    else if (/[0-9]/.test(ch)) w += 0.57;
    else if (/[mw]/.test(ch)) w += 0.8;
    else w += 0.53;
  }
  return w * fs * 1.08; // a little slack for font differences
}
function boxFor(ax: number, ay: number, anchor: Anchor, w: number, fs = LABEL_FS): Box {
  const x0 = anchor === 'start' ? ax : anchor === 'end' ? ax - w : ax - w / 2;
  return { x0, y0: ay - fs * 0.78, x1: x0 + w, y1: ay + fs * 0.24 };
}
const PAD = 4;
function boxHit(a: Box, b: Box): number {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + PAD;
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + PAD;
  return w > 0 && h > 0 ? w * h : 0;
}
function circleHit(b: Box, cx: number, cy: number, r: number): number {
  const nx = Math.max(b.x0, Math.min(cx, b.x1)), ny = Math.max(b.y0, Math.min(cy, b.y1));
  const d = Math.hypot(nx - cx, ny - cy);
  return d < r + PAD ? (r + PAD - d) * 40 : 0;
}

function placeLabels() {
  const placed: Box[] = HUBS.map((h) => boxFor(h.lx, h.ly, 'middle', textWidth(h.short, HUB_LABEL_FS), HUB_LABEL_FS));
  const circles: [number, number, number, string][] = [
    [CX, CY, CORTEX_R + 30, ''],
    ...HUBS.map((h) => [h.x, h.y, HUB_D / 2 + 20, ''] as [number, number, number, string]),
    ...ALL_NODES.map((n) => [n.x, n.y, 12, n.id] as [number, number, number, string]),
  ];
  const cost = (b: Box, self: string) => {
    let c = 0;
    if (b.x0 < VIEW.x + 4 || b.y0 < VIEW.y + 4 || b.x1 > VIEW.x + VIEW.w - 4 || b.y1 > VIEW.y + VIEW.h - 4) c += 1e6;
    for (const p of placed) c += boxHit(b, p);
    for (const [x, y, r, id] of circles) if (id !== self) c += circleHit(b, x, y, r);
    return c;
  };

  const candidates = (n: ApiNode, w: number) => {
    const c = Math.cos(n.angle), s = Math.sin(n.angle);
    const ra: Anchor = Math.abs(c) < 0.35 ? 'middle' : c > 0 ? 'start' : 'end';
    const radial = (d: number) => {
      const px = n.x + c * d, py = n.y + s * d;
      const ay = ra === 'middle' ? (s < 0 ? py : py + LABEL_FS * 0.78) : py + LABEL_FS * 0.3;
      return { x: px, y: ay, anchor: ra };
    };
    const outSide: Anchor = c >= 0 ? 'start' : 'end';
    const inSide: Anchor = outSide === 'start' ? 'end' : 'start';
    const side = (a: Anchor) => ({ x: n.x + (a === 'start' ? 16 : -16), y: n.y + LABEL_FS * 0.3, anchor: a });
    const above = { x: n.x, y: n.y - 16, anchor: 'middle' as Anchor };
    const below = { x: n.x, y: n.y + 16 + LABEL_FS * 0.78, anchor: 'middle' as Anchor };
    const vert = s < 0 ? [above, below] : [below, above];
    return [radial(18), side(outSide), radial(34), side(inSide), ...vert, radial(52), radial(70)].map((p) => ({ ...p, box: boxFor(p.x, p.y, p.anchor, w) }));
  };

  // Outer-ring nodes first (they have the most room outward), then the inner ring.
  const order = [...ALL_NODES].sort((a, b) => (b.idx % 2) - (a.idx % 2));
  for (const n of order) {
    const tries = [n.n];
    for (let k = n.n.length - 2; k >= 6; k -= 2) tries.push(n.n.slice(0, k).trimEnd() + '…');
    let best: { x: number; y: number; anchor: Anchor; box: Box; label: string; c: number } | null = null;
    for (const label of tries) {
      for (const cand of candidates(n, textWidth(label))) {
        const c = cost(cand.box, n.id);
        if (!best || c < best.c) best = { ...cand, label, c };
        if (c === 0) break;
      }
      if (best && best.c === 0) break;
    }
    const b = best!;
    n.tx = Math.round(b.x * 10) / 10;
    n.ty = Math.round(b.y * 10) / 10;
    n.anchor = b.anchor;
    n.label = b.label;
    n.shortened = b.label !== n.n;
    placed.push(b.box);
  }
}
placeLabels();

// Unique external systems, shown in the header
export const UNIQUE_SYSTEMS = new Set(ALL_NODES.map((n) => n.n)).size; // 52
