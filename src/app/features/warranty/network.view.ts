import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { DEALERS, DEALER_COLOR, DEALER_NAME, LEVEL_COLOR, NETWORK_TESTS, WData, lakh } from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

const HUBS = [[130, 105], [430, 105], [130, 285], [430, 285]];
type Hover = { key: 'a' | 'k' | 'm'; v: number } | null;

/** Collusion network: dealer-against-dealer test, shared playbook and the ring inside one dealership. */
@Component({
  selector: 'sn-w-network',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    @let D = data();
    @if (s.has('network')) {
      <div class="stack">
        <h2 class="big">Four dealers, one playbook. No evidence links one dealer to another.</h2>
        <p class="lede">The agents compared every pair of dealers on six measures and found nothing in common. The {{ D.G['clusters'] }} evidence clusters
          each sit inside one dealership. What does recur is inside each dealership: the same customers and the same service manager IDs appear across several clusters.</p>

        <div class="two">
          <section class="sn-card">
            <div class="ph"><b>Cross-dealer collusion test</b><span>every pair of dealers · select a dot to see its claims</span></div>
            <svg viewBox="0 0 560 390" class="cross">
              @for (b of cross().beams; track b.id) {
                <path class="beam" [attr.d]="b.d" />
                <circle r="3.5" fill="#ffe600"><animateMotion [attr.dur]="b.dur" repeatCount="indefinite" [attr.path]="b.d" /></circle>
                <rect class="zero-box" [attr.x]="b.x - 13" [attr.y]="b.y - 10" width="26" height="20" rx="10" />
                <text class="zero" [attr.x]="b.x" [attr.y]="b.y + 4" text-anchor="middle">0</text>
              }
              @for (h of cross().hubs; track h.tag) {
                @for (c of h.clusters; track c.i) {
                  <line [attr.x1]="h.x" [attr.y1]="h.y" [attr.x2]="c.x" [attr.y2]="c.y" [attr.stroke]="h.color" stroke-opacity=".3" />
                  <circle class="dot" [attr.cx]="c.x" [attr.cy]="c.y" [attr.r]="c.r" [attr.fill]="c.color" (click)="openCluster(c.i)"><title>{{ c.title }}</title></circle>
                }
                <circle [attr.cx]="h.x" [attr.cy]="h.y" r="27" class="hub" [attr.stroke]="h.color" />
                <text class="faint" [attr.x]="h.x" [attr.y]="h.y - 2" text-anchor="middle" font-size="9">DEALER</text>
                <text [attr.x]="h.x" [attr.y]="h.y + 11" text-anchor="middle" font-size="10.5" font-weight="600">{{ h.code }}</text>
              }
            </svg>
          </section>
          <section class="sn-card">
            <div class="ph"><b>What was compared between dealers</b><span>links found</span></div>
            @for (t of tests; track t; let i = $index) {
              <div class="test w-in" [style.animation-delay.s]="i * .12"><mat-icon class="fill">check_circle</mat-icon><span>{{ t }}</span><b>0 links</b></div>
            }
            <p class="note">The only image common to two dealers is the manufacturer's standard report template, which the agents discard.</p>
          </section>
        </div>

        <section class="sn-card">
          <div class="ph"><b>The same playbook at every dealer</b><span>% of each dealer's claims carrying the flag</span></div>
          <div class="pb head"><span></span>@for (k of DEALERS; track k) { <b [style.color]="DC[k]">{{ DN[k] }}</b> }</div>
          @for (t of D.typ.slice(0, 5); track t.id; let i = $index) {
            <div class="pb"><span>{{ t.name }}</span>
              @for (k of DEALERS; track k) {
                <div class="cell"><div class="track"><i class="bar-fill" [style.width.%]="D.playbook[k][i]" [style.background]="DC[k]"></i></div><em class="sn-num">{{ D.playbook[k][i] }}%</em></div>
              }
            </div>
          }
        </section>

        <section class="sn-card">
          <div class="ph"><b>Inside one dealership: who recurs across the clusters</b><span>customer → evidence cluster → service manager ID</span></div>
          <div class="sn-tabs">
            @for (k of DEALERS; track k) {
              <button class="sn-tab" [class.active]="dealer() === k" (click)="dealer.set(k); hover.set(null)"><span class="sn-dot" [style.--c]="DC[k]"></span>{{ DN[k] }}</button>
            }
          </div>
          @let R = ring();
          <div class="ringwrap">
            <div class="scroll-x">
              <svg [attr.viewBox]="'0 0 1090 ' + R.h" class="ring">
                <text class="faint cap" x="250" y="12" text-anchor="end">CUSTOMER</text>
                <text class="faint cap" x="520" y="12" text-anchor="middle">EVIDENCE CLUSTER</text>
                <text class="faint cap" x="790" y="12">SERVICE MANAGER ID</text>
                @for (e of R.edges; track $index) {
                  <path class="edge" [attr.d]="e.d" [attr.stroke]="e.color" [attr.stroke-width]="e.w" [class.off]="hover() && e[hover()!.key] !== hover()!.v" />
                }
                @for (c of R.cust; track c.i) {
                  <g class="node" (mouseenter)="hover.set({ key: 'a', v: c.i })" (mouseleave)="hover.set(null)">
                    <circle cx="258" [attr.cy]="c.y" [attr.r]="c.r" [attr.fill]="c.color" />
                    <text x="244" [attr.y]="c.y - 1" text-anchor="end" font-size="12.5" [class.dim]="c.other">{{ c.name }}</text>
                    <text x="244" [attr.y]="c.y + 13" text-anchor="end" font-size="10.5" class="faint">{{ c.meta }}</text>
                  </g>
                }
                @for (c of R.clusters; track c.i) {
                  <g class="node click" (mouseenter)="hover.set({ key: 'k', v: c.i })" (mouseleave)="hover.set(null)" (click)="openCluster(c.id)">
                    <circle cx="520" [attr.cy]="c.y" [attr.r]="c.r" [attr.fill]="c.color" fill-opacity=".28" [attr.stroke]="c.color" stroke-width="1.5" />
                    <text class="halo" x="520" [attr.y]="c.y + 4" text-anchor="middle" font-size="10.5" font-weight="600">{{ c.label }}</text>
                  </g>
                }
                @for (m of R.managers; track m.i) {
                  <g class="node" (mouseenter)="hover.set({ key: 'm', v: m.i })" (mouseleave)="hover.set(null)">
                    <circle cx="782" [attr.cy]="m.y" [attr.r]="m.r" [attr.fill]="m.color" />
                    <text x="800" [attr.y]="m.y - 1" font-size="12.5" [class.dim]="m.other">{{ m.name }}</text>
                    <text x="800" [attr.y]="m.y + 13" font-size="10.5" class="faint">{{ m.meta }}</text>
                  </g>
                }
              </svg>
            </div>
            <div class="say">
              @for (n of R.notes; track n.h) { <div><span class="sn-label">{{ n.h }}</span><p>{{ n.p }}</p></div> }
            </div>
          </div>
        </section>
      </div>
    } @else {
      <section class="sn-card gate"><mat-icon>lock</mat-icon><span>The collusion network is built by the Network agent.</span>
        <button class="sn-btn sn-btn--filled" (click)="s.dispatch('network')">Run Network agent</button></section>
    }
  `,
  styles: [W_STYLES, `
    .two { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 12px; }
    @media (max-width: 1300px) { .two { grid-template-columns: minmax(0, 1fr); } }
    .cross { max-width: 640px; margin: 0 auto; }
    .beam { fill: none; stroke: var(--sn-border-strong); stroke-dasharray: 3 5; }
    .zero-box { fill: var(--sn-surface); stroke: var(--g-green); }
    svg text.zero { fill: var(--g-green); font-size: 11px; font-weight: 600; }
    .hub { fill: var(--sn-surface); stroke-width: 2; }
    .dot { cursor: pointer; } .dot:hover { stroke: var(--sn-text); stroke-width: 1.5; }
    .test { display: flex; align-items: center; gap: 8px; padding: 9px 0; border-bottom: 1px solid var(--sn-border); font-size: 12.5px; color: var(--sn-text); }
    .test mat-icon { font-size: 16px; width: 16px; height: 16px; color: var(--g-green); } .test span { flex: 1; } .test b { color: var(--g-green); font-size: 12px; }
    .pb { display: grid; grid-template-columns: minmax(0, 1.6fr) repeat(4, minmax(0, 1fr)); gap: 14px; align-items: center; padding: 6px 0; font-size: 12px; color: var(--sn-text-2); }
    .pb.head b { font-size: 11.5px; }
    .cell { display: grid; grid-template-columns: minmax(0, 1fr) 34px; gap: 6px; align-items: center; }
    .cell em { font-style: normal; font-size: 11px; text-align: right; color: var(--sn-text); }
    .track { height: 7px; border-radius: 4px; background: var(--sn-surface-3); overflow: hidden; }
    .ringwrap { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 14px; margin-top: 12px; }
    @media (max-width: 1400px) { .ringwrap { grid-template-columns: minmax(0, 1fr); } }
    .ring { min-width: 760px; }
    svg text.cap { font-size: 10px; letter-spacing: 1.2px; }
    .edge { fill: none; stroke-opacity: .45; transition: opacity .2s; } .edge.off { opacity: .08; }
    .node.click { cursor: pointer; }
    .halo { paint-order: stroke; stroke: var(--sn-surface); stroke-width: 3px; }
    .say > div { padding: 10px 0; border-top: 1px solid var(--sn-border); }
    .say p { margin-top: 3px; font-size: 12.5px; line-height: 1.5; color: var(--sn-text); }
    .gate { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 16px; color: var(--sn-text-2); }
  `],
})
export class WarrantyNetwork {
  protected readonly s = inject(WarrantyStore);
  protected readonly data = computed(() => this.s.data() as WData);
  protected readonly DEALERS = DEALERS;
  protected readonly DC = DEALER_COLOR;
  protected readonly DN = DEALER_NAME;
  protected readonly tests = NETWORK_TESTS;
  protected readonly dealer = signal(this.worst());
  protected readonly hover = signal<Hover>(null);

  private worst() {
    return [...(this.s.data()?.dealers ?? [])].sort((a, b) => b.fn / b.n - a.fn / a.n)[0]?.tag ?? DEALERS[0];
  }

  protected openCluster(index: number) { this.s.drill.set({ kind: 'cluster', index }); }

  protected readonly cross = computed(() => {
    const D = this.data();
    const beams: { id: string; d: string; x: number; y: number; dur: string }[] = [];
    for (let a = 0; a < 4; a++) {
      for (let b = a + 1; b < 4; b++) {
        const off = a + b === 3 ? (a === 0 ? -26 : 26) : 0;
        beams.push({ id: `${a}${b}`, d: `M${HUBS[a][0]},${HUBS[a][1]} L${HUBS[b][0]},${HUBS[b][1]}`,
          x: (HUBS[a][0] + HUBS[b][0]) / 2 + off, y: (HUBS[a][1] + HUBS[b][1]) / 2, dur: `${1.6 + ((a + b) % 3) * 0.3}s` });
      }
    }
    const hubs = DEALERS.map((tag, i) => {
      const [x, y] = HUBS[i];
      const own = D.clusters.map((c, idx) => ({ c, idx })).filter((o) => o.c.dealer === tag).sort((p, q) => q.c.amt - p.c.amt);
      const clusters = own.map((o, j) => {
        const angle = (j / own.length) * 6.283 - 1.57;
        return { i: o.idx, x: x + Math.cos(angle) * 62, y: y + Math.sin(angle) * 62, r: 3 + Math.sqrt(o.c.amt) / 170,
          color: LEVEL_COLOR[this.s.clusterLevel(o.idx)], title: `${this.s.clusterName(o.idx)} · ${lakh(o.c.amt)}` };
      });
      return { tag, x, y, color: DEALER_COLOR[tag], code: DEALER_NAME[tag].slice(7), clusters };
    });
    return { beams, hubs };
  });

  protected readonly ring = computed(() => {
    const D = this.data(), k = this.dealer(), R = D.rings[k];
    const cl = R.cl.map((id) => ({ id, ...D.clusters[id] }));
    const nC = R.cust.length, nK = cl.length, nM = R.csm.length;
    const H = Math.max(430, nK * 36 + 40);
    const ya = (i: number) => 30 + (H - 60) * (nC > 1 ? i / (nC - 1) : 0.5);
    const yb = (i: number) => 26 + (H - 52) * (nK > 1 ? i / (nK - 1) : 0.5);
    const yc = (i: number) => H / 2 + (i - (nM - 1) / 2) * Math.min(90, (H - 80) / Math.max(nM, 1));
    const max = Math.max(...R.lc.map((l) => l[2]), ...R.lm.map((l) => l[2]));
    const w = (v: number) => 1 + Math.sqrt(v / max) * 9;
    const edges = [
      ...R.lc.map((l) => ({ a: l[0], k: l[1], m: -1, w: w(l[2]), color: LEVEL_COLOR[this.s.clusterLevel(cl[l[1]].id)],
        d: `M258,${ya(l[0])} C385,${ya(l[0])} 385,${yb(l[1])} 520,${yb(l[1])}` })),
      ...R.lm.map((l) => ({ a: -1, k: l[1], m: l[0], w: w(l[2]), color: R.csm[l[0]].name === 'Not recorded' ? '#8e8e93' : '#30b0c7',
        d: `M520,${yb(l[1])} C655,${yb(l[1])} 655,${yc(l[0])} 782,${yc(l[0])}` })),
    ];
    const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const cust = R.cust.map((c, i) => {
      const other = c.name === 'Single-claim customers';
      return { i, y: ya(i), name: c.name, other, r: other ? 4 : 5 + c.cl * 1.5, color: other ? '#8e8e93' : DEALER_COLOR[k],
        meta: `${plural(c.n, 'claim')} · ${plural(c.ch, 'vehicle')} · ${plural(c.cl, 'cluster')}` };
    });
    const clusters = cl.map((c, i) => ({ i, id: c.id, y: yb(i), r: 6 + Math.sqrt(c.amt) / 75, color: LEVEL_COLOR[this.s.clusterLevel(c.id)],
      label: `${this.s.clusterName(c.id).replace(' cluster', '')} · ${(c.amt / 1e5).toFixed(1)}L` }));
    const managers = R.csm.map((m, i) => {
      const other = m.name === 'Not recorded';
      return { i, y: yc(i), other, name: other ? 'No ID on the claim' : m.name, r: other ? 5 : 6 + m.cl * 1.3, color: other ? '#8e8e93' : '#30b0c7',
        meta: `${m.n} clustered claims · ${plural(m.cl, 'cluster')} · ${lakh(m.amt)}` };
    });
    const topCust = R.cust.filter((c) => c.name !== 'Single-claim customers').sort((a, b) => b.cl - a.cl || b.n - a.n)[0];
    const topMgr = R.csm.filter((m) => m.name !== 'Not recorded').sort((a, b) => b.n - a.n)[0];
    const notes = [
      { h: DEALER_NAME[k], p: `${nK} clusters join ${cl.reduce((a, c) => a + c.n, 0)} job cards worth ${lakh(cl.reduce((a, c) => a + c.amt, 0))}.` },
      ...(topCust ? [{ h: 'Recurring customer', p: `${topCust.name} appears in ${plural(topCust.cl, 'cluster')}, with ${topCust.n} claims on ${plural(topCust.ch, 'vehicle')}.` }] : []),
      ...(topMgr ? [{ h: 'Recurring service manager ID', p: `${topMgr.name} is recorded on ${topMgr.n} clustered claims across ${plural(topMgr.cl, 'cluster')}.` }] : []),
      { h: 'How to read this', p: 'A name that touches several clusters is a lead for interview, not a finding. Select a cluster to see its claims.' },
    ];
    return { h: H, edges, cust, clusters, managers, notes };
  });
}
