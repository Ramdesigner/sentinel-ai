import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SN_UI } from '../../../shared/ui';
import { NetEdge, NetNode } from '../../../shared/charts/chart';
import { SnRelationMap } from '../../../shared/relation-map';
import { G, remap } from '../../../core/palette';

/** Plain-language groups for the evidence network (node `type` → group). */
const CATS: { name: string; color: string; types: string[]; hint: string }[] = [
  { name: 'Subject', color: G.red, types: [], hint: 'the case under investigation' },
  { name: 'Related party', color: G.pink, types: ['director', 'shell'], hint: 'directors, relatives, shell companies' },
  { name: 'Internal', color: G.blue, types: ['employee', 'entity', 'system'], hint: 'our employees, group entities, systems' },
  { name: 'External', color: G.orange, types: ['vendor', 'bank'], hint: 'other vendors and banks' },
  { name: 'Regulator', color: G.purple, types: ['regulator'], hint: 'regulators and authorities' },
];
const TYPE_LABEL: Record<string, string> = {
  vendor: 'Vendor', director: 'Director', employee: 'Employee', entity: 'Group entity',
  shell: 'Shell company', bank: 'Bank', regulator: 'Regulator', system: 'System',
};

/** original Y1 — Evidence network (ECharts force graph) + who's-who side list. */
@Component({
  selector: 'tri-graph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnRelationMap],
  template: `
    @if (!nodes().length) {
      <div class="sn-card"><sn-empty icon="hub" title="No network data." /></div>
    } @else {
      <div class="wrap">
        <div class="sn-card">
          <div class="sn-card__head">
            <span class="sn-card__title">Evidence network — who is connected to whom</span>
            <span class="sn-xs sn-faint">{{ nodes().length }} people & companies · {{ edgeCount() }} links</span>
          </div>
          <div class="hint"><mat-icon class="xs">touch_app</mat-icon>Read left to right: the subject, then who is linked to it · hover a card to trace its links</div>
          <sn-relation-map [nodes]="mapNodes()" [edges]="mapEdges()" [categories]="mapCats" />
        </div>
        <div class="sn-card side">
          <div class="sn-card__head"><span class="sn-card__title">Who's who</span></div>
          @for (g of groups(); track g.name) {
            <div class="grp">
              <div class="gh"><span class="sn-dot" [style.--c]="g.color"></span><b>{{ g.name }}</b><span class="sn-faint">· {{ g.hint }}</span></div>
              @for (n of g.items; track n.id) {
                <div class="nrow">
                  <div class="nm">
                    <div class="nl sn-ellipsis" [matTooltip]="n.full">{{ n.first }}</div>
                    <div class="ns sn-ellipsis">{{ n.type }}{{ n.rest ? ' · ' + n.rest : '' }}</div>
                  </div>
                  <span class="deg sn-mono" matTooltip="Connections">{{ n.deg }}</span>
                </div>
              }
            </div>
          }
          <div class="sn-label links-h">Key links</div>
          @for (e of linkRows(); track $index) {
            <div class="lrow"><span class="sn-dot" [style.--c]="e.color"></span><span class="sn-ellipsis">{{ e.a }} → {{ e.b }}</span><span class="ll">{{ e.label }}</span></div>
          }
        </div>
      </div>
    }
  `,
  styles: `
    :host { display: block; container: tgraph / inline-size; }
    .wrap { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 12px; align-items: start; }
    @container tgraph (max-width: 900px) { .wrap { grid-template-columns: minmax(0, 1fr); } }
    .hint { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--sn-text-3); margin: -6px 0 4px; }
    .side { min-width: 0; }
    .grp + .grp { margin-top: 12px; }
    .gh { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--sn-text-2); margin-bottom: 4px; min-width: 0; }
    .gh b { color: var(--sn-text); font-weight: 600; flex: none; }
    .gh .sn-faint { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .gh .sn-dot { width: 7px; height: 7px; flex: none; }
    .nrow { display: flex; align-items: center; gap: 8px; padding: 6px 0 6px 13px; border-top: 1px solid var(--sn-border); }
    .nm { flex: 1; min-width: 0; }
    .nl { font: 500 12.5px var(--sn-font-display); color: var(--sn-text); }
    .ns { font-size: 11px; color: var(--sn-text-3); margin-top: 1px; }
    .deg { flex: none; font-size: 11px; color: var(--sn-text-2); padding: 1px 6px; border-radius: 5px; background: var(--sn-surface-3); }
    .links-h { margin: 16px 0 4px; }
    .lrow { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--sn-text); padding: 5px 0; border-top: 1px solid var(--sn-border); min-width: 0; }
    .lrow .sn-dot { width: 6px; height: 6px; flex: none; }
    .lrow > .sn-ellipsis { flex: 1; min-width: 0; }
    .ll { flex: none; font-size: 11px; color: var(--sn-text-3); max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `,
})
export class TriGraph {
  nodesIn = input<any[] | undefined>(undefined, { alias: 'nodes' });
  edgesIn = input<any[] | undefined>(undefined, { alias: 'edges' });

  nodes = computed(() => this.nodesIn() || []);
  private edges = computed(() => {
    const ids = new Set(this.nodes().map((n) => n.id));
    return (this.edgesIn() || []).filter((e) => ids.has(e.from) && ids.has(e.to));
  });
  edgeCount = computed(() => this.edges().length);
  private subjectId = computed(() => {
    const ns = this.nodes();
    return ns.length ? ns.reduce((a, b) => (b.size > a.size ? b : a)).id : null;
  });
  private cat(n: any) {
    if (n.id === this.subjectId()) return 0;
    const i = CATS.findIndex((c) => c.types.includes(n.type));
    return i < 0 ? 2 : i;
  }
  private deg(id: string) { return this.edges().filter((e) => e.from === id || e.to === id).length; }
  private parts(n: any) {
    const lines = String(n.label).split('\n').map((l) => l.trim()).filter(Boolean);
    return { first: lines[0] ?? n.id, rest: lines.slice(1).join(' · '), full: lines.join(' · ') };
  }

  readonly mapCats = CATS.map((c, i) => ({ name: c.name, color: c.color, icon: ['gpp_maybe', 'group', 'domain', 'storefront', 'gavel'][i] }));
  mapNodes = computed<NetNode[]>(() =>
    this.nodes().map((n) => {
      const p = this.parts(n);
      return {
        id: n.id, label: p.first, category: this.cat(n),
        size: Math.max(16, Math.min(46, Math.round(n.size * 0.8))),
        sub: (TYPE_LABEL[n.type] ?? n.type) + (p.rest ? ' · ' + p.rest : ''),
        focus: n.id === this.subjectId(),
      };
    }));
  mapEdges = computed<NetEdge[]>(() => this.edges().map((e) => ({ source: e.from, target: e.to, label: e.label, color: e.color, weight: 1.8 })));

  groups = computed(() =>
    CATS.map((c, i) => ({
      ...c,
      items: this.nodes().filter((n) => this.cat(n) === i).map((n) => ({
        id: n.id, ...this.parts(n), type: TYPE_LABEL[n.type] ?? n.type, deg: this.deg(n.id),
      })),
    })).filter((g) => g.items.length),
  );

  linkRows = computed(() => {
    const name = (id: string) => this.parts(this.nodes().find((n) => n.id === id) ?? { id, label: id }).first;
    return this.edges().map((e) => ({ a: name(e.from), b: name(e.to), label: String(e.label ?? ''), color: remap(e.color) }));
  });
}
