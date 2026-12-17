import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { NetEdge, NetNode } from '../../shared/charts/chart';
import { SnRelationMap } from '../../shared/relation-map';
import { G } from '../../core/palette';
import { EFX_BITS } from './efx-bits';
import { EfxState } from './efx-state.service';
import {
  ALERTS, CUSTODIANS_SEED, EXHIBITS, EmailAlert, Exhibit, GRAPH_EDGES, GRAPH_NODES, GraphNode, HUNTS, HuntHit,
} from './email-forensics.data';

/** How a graph address appears in alerts, exhibits and hunt hits (short forms used by the mail stream). */
const ALIASES: Record<string, string[]> = {
  'rajesh.malhotra': ['rajesh.malhotra', 'r.malhotra', 'rajesh'],
  'cost.center.head': ['cost.center.head', 'cost.head'],
  'suresh.m@prism': ['suresh.m', 'suresh'],
  'accounts@smhold': ['accounts@smhold', 'accounts.sm'],
};

interface Link { other: string; vol: number; ah: boolean; ring: boolean; out: boolean }
interface Person {
  n: GraphNode;
  kind: 'Internal' | 'External';
  role: string;
  color: string;
  icon: string;
  links: Link[];
  vol: number;
  ahVol: number;
  ahShare: number;
  alerts: EmailAlert[];
  exhibits: Exhibit[];
  hits: HuntHit[];
  custodian: boolean;
}

/** Organisation Communication Graph — GNN community detection (who-talks-to-whom). */
@Component({
  selector: 'efx-graph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SnRelationMap, ...SN_UI, ...EFX_BITS, SnModal],
  template: `
    <section class="sn-card card">
      <header class="head">
        <span class="sn-avatar-icon sm" style="--c: var(--g-red)"><mat-icon>hub</mat-icon></span>
        <div class="ht">
          <div class="sn-card__title">Communication graph</div>
          <div class="sn-card__sub">Who emails whom · click a person for details</div>
        </div>
      </header>

      <sn-relation-map class="chart" [nodes]="mapNodes" [edges]="mapEdges" [categories]="categories" [showLabels]="false" [clickable]="true" (nodeClick)="onClick($event)" />
    </section>

    @if (person(); as p) {
      <sn-modal [open]="true" (close)="sel.set(null)" [icon]="p.icon" [color]="p.color" [title]="p.n.id"
                [subtitle]="p.role" [width]="980">
        <div modal-badges>
          <span class="sn-chip sn-chip--sm" [style.--c]="p.kind === 'Internal' ? blue : red">{{ p.kind }}</span>
          @if (p.n.broker) { <span class="sn-chip sn-chip--sm" [style.--c]="orange"><mat-icon>device_hub</mat-icon>Broker · 0.91</span> }
          @if (p.n.ring) { <span class="sn-chip sn-chip--sm" [style.--c]="purple"><mat-icon>hub</mat-icon>Community R-07</span> }
          @if (p.custodian) { <span class="sn-chip sn-chip--sm sn-chip--outline"><mat-icon>inventory_2</mat-icon>Custodian</span> }
        </div>

        <div class="pm-stats">
          <div class="pm-stat"><span class="pm-l">People they email</span><span class="pm-v">{{ p.links.length }}</span><span class="pm-s">direct links in the graph</span></div>
          <div class="pm-stat"><span class="pm-l">Message volume</span><span class="pm-v">{{ p.vol }}</span><span class="pm-s">sum of link weights (1–5 each)</span></div>
          <div class="pm-stat"><span class="pm-l">After-hours share</span><span class="pm-v" [style.color]="p.ahShare >= 50 ? orange : null">{{ p.ahShare }}%</span><span class="pm-s">of their message volume</span></div>
          <div class="pm-stat"><span class="pm-l">Linked alerts</span><span class="pm-v" [style.color]="p.alerts.length ? red : null">{{ p.alerts.length }}</span><span class="pm-s">live alerts naming them</span></div>
        </div>

        <div class="pm-grid pm-grid--2">
          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Who they talk to</span><span class="sn-faint sn-xs">by volume</span></div>
            @if (p.links.length) {
              <div class="links">
                @for (l of p.links; track l.other) {
                  <div class="lk">
                    <efx-avatar [addr]="l.other" [size]="22" />
                    <span class="lk-n sn-ellipsis" [matTooltip]="l.other">{{ l.other }}</span>
                    <div class="sn-meter" [style.--c]="l.ring ? purple : 'var(--sn-text-3)'"><i [style.--v]="l.vol * 20 + '%'"></i></div>
                    <span class="lk-v sn-num">{{ l.vol }}</span>
                    @if (l.ah) { <span class="sn-chip sn-chip--sm" [style.--c]="orange">After-hours</span> }
                    @else { <span class="sn-chip sn-chip--sm sn-chip--outline">Office hours</span> }
                  </div>
                }
              </div>
            } @else {
              <p class="none">No email links in the observed window.</p>
            }
          </div>

          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Linked alerts</span><span class="sn-chip sn-chip--sm sn-chip--outline">{{ p.alerts.length }}</span></div>
            @if (p.alerts.length) {
              <div class="alerts">
                @for (a of p.alerts; track a.id) {
                  <div class="al">
                    <div class="al-top">
                      <b class="sn-mono">{{ a.rule }}</b>
                      <span class="sn-ellipsis al-rn">{{ a.ruleName }}</span>
                      <span class="sn-spacer"></span>
                      <span class="sn-chip sn-chip--sm" [style.--c]="a.sev">{{ sevLabel(a.sevL) }}</span>
                    </div>
                    <p class="al-q"><efx-quote [text]="a.snip" /></p>
                    <div class="al-foot">
                      <span class="sn-faint sn-mono">{{ a.id }} · {{ a.t }}</span>
                      <span class="sn-spacer"></span>
                      <button class="sn-btn sn-btn--sm" (click)="investigate(a)">Investigate<mat-icon>arrow_forward</mat-icon></button>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <p class="none">No live alerts name this address.</p>
            }
          </div>
        </div>

        @if (p.exhibits.length || p.hits.length) {
          <div class="sn-card pm-card ev">
            <div class="sn-card__head"><span class="sn-card__title">Evidence that mentions them</span><span class="sn-faint sn-xs">exhibits and hunt results</span></div>
            <ul class="pm-signals">
              @for (e of p.exhibits; track e.ex) {
                <li><efx-intent [intent]="e.int" /><b class="sn-mono">{{ e.ex }}</b><span class="sn-ellipsis">{{ e.sub }}</span><span class="sn-spacer"></span><span class="sn-faint sn-mono sn-xs">{{ e.date }}</span></li>
              }
              @for (h of p.hits; track h.ex) {
                <li><efx-intent [intent]="h.int" /><b class="sn-mono">{{ h.ex }}</b><span class="hl"><efx-quote [text]="h.l" [quoted]="false" /></span></li>
              }
            </ul>
          </div>
        }

        <div modal-footer>
          <button class="sn-btn" (click)="sel.set(null)">Close</button>
          <button class="sn-btn" [disabled]="idx() <= 0" (click)="step(-1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="idx() >= people.length - 1" (click)="step(1)">Next<mat-icon>chevron_right</mat-icon></button>
        </div>
      </sn-modal>
    }
  `,
  styles: `
    .card { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
    .head { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--sn-border); }
    .ht { min-width: 0; }
    .chart { margin: 4px 0 8px; }

    .pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1px; background: var(--sn-border); border: 1px solid var(--sn-border); border-radius: 12px; overflow: hidden; margin-bottom: 12px; }
    .pm-stat { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; background: var(--sn-surface); }
    .pm-l { font-size: 12px; color: var(--sn-text-2); }
    .pm-v { font: 600 24px/1.15 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); font-feature-settings: 'tnum'; }
    .pm-s { font-size: 11.5px; color: var(--sn-text-3); }
    .pm-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; margin-bottom: 12px; }
    @media (max-width: 900px) { .pm-grid { grid-template-columns: 1fr; } }
    .pm-card { box-shadow: none; }
    .pm-signals { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
    .pm-signals li { display: flex; align-items: center; gap: 10px; min-width: 0; font-size: 12.5px; color: var(--sn-text); padding: 8px 10px; border-radius: 8px; background: var(--sn-surface-2); }
    .pm-signals b { font-size: 11.5px; font-weight: 600; flex: none; }
    .pm-signals .hl { flex: 1; min-width: 0; line-height: 1.5; }

    .links { display: flex; flex-direction: column; }
    .lk { display: grid; grid-template-columns: 22px minmax(0, 1fr) 70px 18px 92px; gap: 10px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--sn-border); }
    .lk:last-child { border-bottom: 0; }
    .lk-n { font: 400 12.5px var(--sn-font); color: var(--sn-text); }
    .lk .sn-meter { height: 5px; }
    .lk-v { font-size: 13px; text-align: right; }
    .lk .sn-chip { justify-self: end; }
    .alerts { display: flex; flex-direction: column; }
    .al { display: flex; flex-direction: column; gap: 4px; padding: 10px 0; border-bottom: 1px solid var(--sn-border); }
    .al:first-child { padding-top: 2px; }
    .al:last-child { border-bottom: 0; padding-bottom: 0; }
    .al-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .al-top b { font-size: 12px; font-weight: 600; }
    .al-rn { font-size: 12px; color: var(--sn-text-2); min-width: 0; }
    .al-q { font-size: 13px; line-height: 1.5; color: var(--sn-text); }
    .al-foot { display: flex; align-items: center; gap: 8px; font-size: 11px; }
    .none { font-size: 12.5px; color: var(--sn-text-3); }
    .ev { margin-bottom: 0; }
  `,
})
export class EfxGraph {
  private s = inject(EfxState);
  blue = G.blue; red = G.red; orange = G.orange; purple = G.purple;

  /** Selected node id → opens the person popup. */
  sel = signal<string | null>(null);

  readonly categories = [
    { name: 'Internal', color: G.blue, icon: 'person' },
    { name: 'External', color: G.red, icon: 'storefront' },
    { name: 'Broker', color: G.orange, icon: 'device_hub' },
    { name: 'Community R-07', color: G.purple, icon: 'hub' },
  ];

  /** Everyone in the graph with derived figures, internal first. */
  people: Person[] = GRAPH_NODES.map((n) => this.derive(n));

  readonly mapNodes: NetNode[] = this.people.map((p) => ({
    id: p.n.id,
    label: p.n.id,
    category: p.n.broker ? 2 : p.n.ring ? 3 : p.n.int ? 0 : 1,
    focus: !!p.n.broker,
    sub: `${p.role} · ${p.ahShare}% after-hours`,
  }));
  readonly mapEdges: NetEdge[] = GRAPH_EDGES.map<NetEdge>(([a, b, vol, ah, ring]) => ({
    source: a,
    target: b,
    weight: 1 + vol * 0.6,
    dashed: !!ah,
    color: ring ? G.purple : undefined,
    label: `volume ${vol}${ah ? ' · after-hours' : ''}${ring ? ' · inside R-07' : ''}`,
  }));

  idx = computed(() => this.people.findIndex((p) => p.n.id === this.sel()));
  person = computed(() => (this.idx() >= 0 ? this.people[this.idx()] : null));

  onClick(id: string) {
    this.sel.set(id);
  }
  step(d: number) {
    const i = this.idx() + d;
    if (i >= 0 && i < this.people.length) this.sel.set(this.people[i].n.id);
  }
  investigate(a: EmailAlert) {
    this.sel.set(null);
    this.s.investigateAlert(a);
  }
  sevLabel(l: string) { return l.charAt(0) + l.slice(1).toLowerCase(); }

  private derive(n: GraphNode): Person {
    const links: Link[] = GRAPH_EDGES
      .filter(([a, b]) => a === n.id || b === n.id)
      .map(([a, b, vol, ah, ring]) => ({ other: a === n.id ? b : a, vol, ah: !!ah, ring: !!ring, out: a === n.id }))
      .sort((x, y) => y.vol - x.vol);
    const vol = links.reduce((s, l) => s + l.vol, 0);
    const ahVol = links.filter((l) => l.ah).reduce((s, l) => s + l.vol, 0);
    const names = ALIASES[n.id] ?? [n.id];
    const mentions = (text: string) => names.some((k) => text.toLowerCase().includes(k));
    const kind = n.int ? 'Internal' : 'External';
    return {
      n,
      kind,
      role: n.broker
        ? 'Internal · broker 0.91 — bridges 3 vendors'
        : n.ring ? 'External · member of community R-07'
        : n.int ? 'Internal mailbox' : 'External counterparty',
      color: n.broker ? G.orange : n.ring ? G.purple : n.int ? G.blue : G.red,
      icon: n.int ? 'badge' : 'storefront',
      links,
      vol,
      ahVol,
      ahShare: vol ? Math.round((ahVol / vol) * 100) : 0,
      alerts: ALERTS.filter((a) => mentions(a.who)),
      exhibits: EXHIBITS.filter((e) => mentions(e.from) || mentions(e.to)),
      hits: HUNTS.flatMap((h) => h.hits).filter((h) => mentions(h.l.split('·')[0]))
        .filter((h, i, arr) => arr.findIndex((x) => x.ex === h.ex) === i),
      custodian: CUSTODIANS_SEED.some((c) => names.includes(c) || c === n.id),
    };
  }
}
