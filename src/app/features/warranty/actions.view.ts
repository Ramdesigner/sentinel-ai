import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { ACTION_COLORS, ACTION_PACKS, DEALERS, DEALER_COLOR, DEALER_NAME, WData, lakh } from './warranty.data';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

/** Action centre: every claim sits in one action group, approved group by group. */
@Component({
  selector: 'sn-w-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI],
  template: `
    @let D = data();
    @if (s.has('adjudicator')) {
      @let m = meter();
      <div class="stack">
        <h2 class="big">{{ m.total }} exceptions become four decisions.</h2>
        <p class="lede">Every claim is placed in exactly one action group, by the strongest finding against it. Approve a group and the same action applies to every claim inside it.</p>

        <section class="sn-card progress">
          <div>
            <span class="sn-label">{{ m.text }}</span>
            <div class="track"><i [style.width.%]="m.pct"></i></div>
          </div>
          <button class="sn-btn sn-btn--filled" [disabled]="m.pct >= 100" (click)="approveAll()"><mat-icon>done_all</mat-icon>Approve all recommended</button>
        </section>

        <div class="packs">
          @for (p of packs(); track p.i; let n = $index) {
            <section class="sn-card pack w-in" [class.done]="s.approved().has(p.i)" [style.--c]="p.color" [style.animation-delay.s]="n * .08">
              <div class="head"><span class="sn-label">Action group {{ n + 1 }}</span>@if (s.approved().has(p.i)) { <span class="stamp">Approved</span> }</div>
              <h3>{{ p.name }}</h3>
              <p class="d">{{ p.d }}</p>
              <div class="nums"><div><b class="sn-num">{{ p.amt }}</b><span>approved value</span></div><div><b class="sn-num">{{ p.n }}</b><span>claims</span></div><div><b class="sn-num">{{ p.dealers.length }}</b><span>dealers</span></div></div>
              <div class="split">@for (d of p.dealers; track d.k) { <i [style.flex-grow]="d.amt" [style.background]="d.c" [matTooltip]="d.name + ' · ' + d.value"></i> }</div>
              <div class="key">@for (d of p.dealers; track d.k) { <span><i [style.background]="d.c"></i>{{ d.k }} · {{ d.n }}</span> }</div>
              <div class="chips">
                @for (g of p.groups.slice(0, 5); track g[0]) { <span>{{ g[0] }} · {{ g[1] }}</span> }
                @if (p.groups.length > 5) { <span>+{{ p.groups.length - 5 }} more groups</span> }
              </div>
              <ol>@for (st of p.steps; track st) { <li>{{ st }}</li> }</ol>
              <div class="acts">
                <button class="sn-btn" [class.sn-btn--filled]="!s.approved().has(p.i)" (click)="s.toggleApproval(p.i)">{{ s.approved().has(p.i) ? 'Approved · undo' : 'Approve for all ' + p.n + ' claims' }}</button>
                <button class="sn-btn" (click)="view(p.i, p.name)">View claims</button>
              </div>
            </section>
          }
        </div>

        <div class="two">
          <section class="sn-card"><span class="sn-label">Closed by the agents</span><h3>{{ D.acts[5].name }}: {{ D.acts[5].n }} claims · {{ lakh(D.acts[5].amt) }}</h3>
            <p class="d">The goodwill pair. The approval mail in the folder covers both vehicles.</p></section>
          <section class="sn-card"><span class="sn-label">Nothing found</span><h3>{{ D.acts[6].name }}: {{ D.acts[6].n }} claims · {{ lakh(D.acts[6].amt) }}</h3>
            <p class="d">No red flag on any of the seven tests.</p></section>
        </div>

        <div class="sn-label">Preventive controls · what a check at submission would catch</div>
        <div class="packs controls">
          @for (c of controls(); track c.t) {
            <section class="sn-card"><h3>{{ c.t }}</h3><p class="d">{{ c.d }}</p><b class="v sn-num">{{ c.amt }}</b><p class="d">{{ c.n }} claims in this population are involved.</p></section>
          }
        </div>
      </div>
    } @else {
      <section class="sn-card gate"><mat-icon>lock</mat-icon><span>Action groups are assembled by the Adjudicator agent.</span>
        <button class="sn-btn sn-btn--filled" (click)="s.dispatch('adjudicator')">Run Adjudicator agent</button></section>
    }
  `,
  styles: [W_STYLES, `
    .progress { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .progress > div { flex: 1; min-width: 240px; }
    .track { height: 8px; margin-top: 8px; border-radius: 4px; background: var(--sn-surface-3); overflow: hidden; }
    .track i { display: block; height: 100%; background: linear-gradient(90deg, #ffe600, #ff8a00); transition: width .6s var(--sn-ease-emph); }
    .packs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 1500px) { .packs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .pack { display: flex; flex-direction: column; gap: 10px; border-top: 3px solid var(--c); transition: border-color .3s; }
    .pack.done { border-color: var(--g-green); }
    .head { display: flex; justify-content: space-between; align-items: center; min-height: 20px; }
    .stamp { font-size: 10.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--g-green); border: 1.5px solid var(--g-green); border-radius: 5px; padding: 1px 6px;
      transform: rotate(-6deg); animation: sn-scale-in .3s var(--sn-ease-emph) both; }
    h3 { font: 600 14px var(--sn-font-display); color: var(--sn-text); margin-top: 2px; }
    .d { font-size: 12px; line-height: 1.5; color: var(--sn-text-2); }
    .nums { display: grid; grid-template-columns: 1.6fr 1fr 1fr; gap: 8px; }
    .nums div { display: flex; flex-direction: column; } .nums b { font-size: 16px; color: var(--sn-text); } .nums span { font-size: 10.5px; color: var(--sn-text-3); }
    .split { display: flex; gap: 2px; height: 7px; } .split i { flex-basis: 0; border-radius: 3px; }
    .pack .key { margin-top: 0; }
    .chips { display: flex; flex-wrap: wrap; gap: 5px; } .chips span { font-size: 11px; padding: 2px 7px; border-radius: 6px; background: var(--sn-surface-3); color: var(--sn-text-2); }
    ol { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.6; color: var(--sn-text-2); }
    .acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .controls .v { display: block; font-size: 22px; color: var(--sn-text); margin: 10px 0 2px; }
    .gate { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 16px; color: var(--sn-text-2); }
  `],
})
export class WarrantyActions {
  protected readonly s = inject(WarrantyStore);
  protected readonly data = computed(() => this.s.data() as WData);
  protected readonly lakh = lakh;

  protected readonly packs = computed(() => {
    const D = this.data();
    return ACTION_PACKS.map((p) => {
      const a = D.acts[p.i];
      const groups: Record<string, number> = {};
      D.nodes.filter((n) => n.act === p.i).forEach((n) => {
        let key: string;
        if (p.i < 2) key = n.c >= 0 ? this.s.clusterName(n.c) : 'Other';
        else if (p.i === 2) key = D.typ[(n.fl >> 5) & 1 ? 5 : 3].name;
        else key = D.typ[[1, 2, 4].find((i) => (n.fl >> i) & 1) ?? -1]?.name ?? 'Other';
        groups[key] = (groups[key] ?? 0) + 1;
      });
      return {
        ...p, name: a.name, color: ACTION_COLORS[p.i], n: a.n, amt: lakh(a.amt),
        dealers: DEALERS.filter((k) => a.by[k][0]).map((k) => ({
          k: DEALER_NAME[k].slice(7), name: DEALER_NAME[k], c: DEALER_COLOR[k], n: a.by[k][0], amt: a.by[k][1], value: lakh(a.by[k][1]),
        })),
        groups: Object.entries(groups).sort((x, y) => y[1] - x[1]),
      };
    });
  });

  protected readonly meter = computed(() => {
    const D = this.data();
    const sum = (ids: number[], f: 'n' | 'amt') => ids.reduce((t, i) => t + D.acts[i][f], 0);
    const all = ACTION_PACKS.map((p) => p.i), done = all.filter((i) => this.s.approved().has(i));
    return {
      total: sum(all, 'n'), pct: (sum(done, 'amt') / sum(all, 'amt')) * 100,
      text: `${sum(done, 'n')} of ${sum(all, 'n')} claims actioned · ${lakh(sum(done, 'amt'))} of ${lakh(sum(all, 'amt'))}`,
    };
  });

  protected readonly controls = computed(() => {
    const D = this.data(), g = D.G, odo = D.typ[5], bill = D.cases['bill'], tyre = D.cases['tyre'];
    return [
      { t: 'Photo fingerprint at submission', d: 'Reject any photograph already used on another chassis.', n: g['strict'], amt: lakh(g['strictAmt']) },
      { t: 'Per-vehicle proof on batch reports', d: 'A covering report needs a serial-numbered photo for each vehicle.', n: tyre.n, amt: lakh(tyre.amt) },
      { t: 'Odometer sequence check', d: 'Block a claim whose reading conflicts with the previous visit.', n: odo.n, amt: lakh(odo.amt) },
      { t: 'One bill, one claim', d: 'Fingerprint outside-repair bills the same way as photographs.', n: bill.n, amt: lakh(bill.amt) },
    ];
  });

  protected approveAll() {
    ACTION_PACKS.forEach((p) => { if (!this.s.approved().has(p.i)) this.s.toggleApproval(p.i); });
  }

  protected view(i: number, name: string) { this.s.openList(name, (n) => n.act === i); }
}
