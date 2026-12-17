import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { CASE_DEFS, LEVEL_COLOR, LEVEL_NAME, WData, inr, lakh, num, reuseFact } from './warranty.data';
import { WarrantyCompare } from './compare.component';
import { WarrantyStore } from './warranty.store';
import { W_STYLES } from './warranty.styles';

/** One warranty case file: headline, evidence as filed, the claims behind it and how the agents reasoned. */
@Component({
  selector: 'sn-w-case-file',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal, WarrantyCompare],
  template: `
  @let f = file();
  <div class="stack">
    @if (showHeader()) {
    <header class="w-in">
      <div class="tagline"><span class="sn-label">{{ f.def.s }} · {{ f.dealers }}</span><span class="pill" [style.--c]="f.color">{{ f.level }}</span></div>
      <h2 class="big">{{ f.def.t }}</h2>
      <p class="lede">{{ f.one }}</p>
    </header>
    }

    @if (showFacts()) {
    <div class="facts">
      @for (x of f.facts; track x[1]) { <div class="sn-card"><b class="sn-num">{{ x[0] }}</b><span>{{ x[1] }}</span></div> }
    </div>
    }

    @if (f.c.cmp) { <sn-w-compare [case]="f.c" /> } @else {
    <section class="sn-card">
      <div class="ph"><b>Evidence as filed</b><span>select a photograph to see every claim it was filed with</span></div>
      <div class="gallery">
        @for (e of f.c.ev; track e.src; let i = $index) {
          <button class="exhibit" [class.sel]="picked() === i" (click)="picked.set(i)" [attr.aria-label]="'Exhibit ' + letter(i) + ', reused in ' + e.n + ' claims'">
            <span class="im"><img [src]="e.src" [alt]="'Exhibit ' + letter(i)" loading="lazy" />
              <em>Exhibit {{ letter(i) }}</em>
              <span class="cnt"><mat-icon>content_copy</mat-icon>×{{ e.n }}</span>
              @if (e.blur) { <small>blurred for confidentiality</small> }
              <span class="zoom"><mat-icon>open_in_full</mat-icon></span>
            </span>
            <span class="ex-body">
              <b>Reused in {{ e.n }} claims</b>
              <span class="ex-meta"><span>{{ e.nch }} vehicles</span><span>{{ e.where.join(' · ') }}</span>
                <span>{{ e.variants > 1 ? e.variants + ' re-saved versions' : 'identical file' }}</span></span>
              <span class="ex-jc"><mat-icon>receipt_long</mat-icon><span class="sn-mono">{{ e.jcs[0] }}</span>@if (e.jcs.length > 1) { <i>+{{ e.jcs.length - 1 }} more</i> }</span>
            </span>
          </button>
        }
      </div>
      @for (d of f.c.files; track d.name) {
        <div class="doc"><mat-icon>attach_file</mat-icon><span class="sn-ellipsis">{{ d.name }}</span><b>identical file in {{ d.n }} job cards</b></div>
      }
    </section>
    }

    @if (exhibit(); as x) {
      <sn-modal [open]="true" (close)="picked.set(-1)" icon="image_search" color="#e0b000" [width]="640"
                [title]="'Exhibit ' + letter(picked()) + ' · reused in ' + x.e.n + ' claims'" [subtitle]="x.e.nch + ' vehicles · ' + x.e.where.join(' and ') + ' · ' + (x.e.variants > 1 ? x.e.variants + ' re-saved versions matched' : 'identical file')">
        <div class="xp-img"><img [src]="x.e.src" [alt]="'Exhibit ' + letter(picked())" />@if (x.e.blur) { <small>blurred for confidentiality</small> }</div>
        <div class="xp-facts">
          <div><b class="sn-num">{{ x.e.n }}</b><span>claims</span></div>
          <div><b class="sn-num">{{ x.e.nch }}</b><span>vehicles</span></div>
          <div><b class="sn-num">{{ lakh(x.amt) }}</b><span>approved on these claims</span></div>
          <div><b class="sn-num">{{ x.e.variants }}</b><span>{{ x.e.variants > 1 ? 'versions of the file' : 'version of the file' }}</span></div>
        </div>
        <div class="sn-label xp-l">The same photograph was filed with these job cards</div>
        <div class="xp-list">
          @for (r of x.rows; track r.jc) {
            <div class="xp-row">
              <span class="xp-jc sn-mono">{{ r.jc }}</span>
              <span class="xp-mid"><b>{{ r.date }}</b><small>Chassis …{{ r.ch }} · {{ r.reg }} · {{ num(r.km) }} km</small></span>
              <b class="sn-num">{{ inr(r.amt) }}</b>
            </div>
          }
        </div>
        <div modal-footer><span class="sn-spacer"></span>
          <button class="sn-btn" [disabled]="picked() <= 0" (click)="picked.set(picked() - 1)"><mat-icon>chevron_left</mat-icon>Previous</button>
          <button class="sn-btn" [disabled]="picked() >= f.c.ev.length - 1" (click)="picked.set(picked() + 1)">Next<mat-icon>chevron_right</mat-icon></button>
        </div>
      </sn-modal>
    }

    <section class="sn-card">
      <div class="ph"><b>Claims in this file</b><span>from the claim register · each circle is one claim, sized by approved value</span></div>
      <div class="tl">
        <div class="tl-track">
          @for (p of f.timeline; track p.jc) {
            <i class="tl-dot" [class.hl]="marked()?.has(p.jc)" [class.dim]="marked() && !marked()!.has(p.jc)"
               [style.left.%]="p.x" [style.width.px]="p.r * 2" [style.height.px]="p.r * 2" [matTooltip]="p.title"></i>
          }
        </div>
        <div class="tl-ends"><span>{{ f.c.claims[0].date }}</span><span>{{ f.c.claims[f.c.claims.length - 1].date }}</span></div>
      </div>
      <div class="scroll-x">
        <table class="sn-table">
          <thead><tr><th>Repair date</th><th>Job card</th><th>Chassis</th><th>Reg.</th><th class="r">Odometer km</th><th>Warranty type</th><th>Customer</th><th class="r">Approved</th></tr></thead>
          <tbody>
            @for (r of f.c.claims; track r.jc) {
              <tr [class.hl]="marked()?.has(r.jc)" [class.dim]="marked() && !marked()!.has(r.jc)">
                <td>{{ r.date }}</td><td class="sn-mono">{{ r.jc }}</td><td class="sn-mono">…{{ r.ch }}</td><td>{{ r.reg }}</td>
                <td class="r sn-num">{{ num(r.km) }}</td><td>{{ r.type }}</td><td>{{ r.cust }}</td><td class="r sn-num">{{ inr(r.amt) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <section class="sn-card">
      <div class="ph"><b>How the agents reasoned</b><span>trace</span></div>
      <div class="why">
        <ol class="steps">
          @for (st of f.steps; track $index) {
            <li class="w-in" [style.animation-delay.s]="$index * .08">
              <span class="st-ic"><mat-icon>{{ icon(st[0]) }}</mat-icon></span>
              <span><b>{{ st[0] }}</b>{{ st[1] }}</span>
            </li>
          }
        </ol>
        <div>
          <div class="box"><b>What could explain it</b>{{ f.def.q }}</div>
          @if (showHeader()) { <div class="box act"><b>Recommended action</b>{{ f.def.a }}</div> }
        </div>
      </div>
    </section>
  </div>
  `,
  styles: [W_STYLES, `
    .tagline { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 6px; }
    .facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    .facts div { display: flex; flex-direction: column; gap: 4px; }
    .facts b { font-size: 22px; font-weight: 600; color: var(--sn-text); } .facts span { font-size: 11.5px; color: var(--sn-text-2); }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .exhibit { display: flex; flex-direction: column; align-items: stretch; text-align: left; padding: 0; overflow: hidden; font: inherit; color: inherit; cursor: pointer;
      border: 1px solid var(--sn-border); border-radius: 14px; background: var(--sn-surface-2); transition: border-color .2s, transform .2s; }
    .exhibit:hover, .exhibit:focus-visible { transform: translateY(-2px); border-color: #e0b000; outline: none; }
    .exhibit.sel { border-color: #ffe600; }
    .im { position: relative; display: block; height: 150px; overflow: hidden; background: #000; }
    .im img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s var(--sn-ease-emph); }
    .exhibit:hover .im img { transform: scale(1.04); }
    .im em { position: absolute; left: 8px; top: 8px; font-style: normal; font-size: 10.5px; font-weight: 700; background: #ffe600; color: #1a1a24; border-radius: 5px; padding: 2px 7px; }
    .cnt { position: absolute; right: 8px; top: 8px; display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 999px;
      font-size: 11px; font-weight: 700; color: #fff; background: rgba(255, 138, 0, .92); }
    .cnt mat-icon { font-size: 12px; width: 12px; height: 12px; }
    .im small { position: absolute; left: 8px; bottom: 8px; font-size: 10px; background: rgba(0, 0, 0, .7); color: #fff; border-radius: 4px; padding: 1px 6px; }
    .zoom { position: absolute; right: 8px; bottom: 8px; width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center;
      background: rgba(0, 0, 0, .6); color: #fff; opacity: 0; transition: opacity .2s; }
    .zoom mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .exhibit:hover .zoom { opacity: 1; }
    .ex-body { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px 12px; }
    .ex-body > b { font-size: 13px; color: var(--sn-text); }
    .ex-meta { display: flex; flex-wrap: wrap; gap: 4px 0; font-size: 11px; color: var(--sn-text-3); }
    .ex-meta span:not(:last-child)::after { content: '·'; margin: 0 6px; color: var(--sn-text-3); }
    .ex-jc { display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px solid var(--sn-border); font-size: 11.5px; color: var(--sn-text-2); }
    .ex-jc mat-icon { font-size: 14px; width: 14px; height: 14px; color: #e0b000; }
    .ex-jc i { font-style: normal; color: var(--sn-text-3); }
    .xp-img { position: relative; border-radius: 12px; overflow: hidden; background: #000; }
    .xp-img img { display: block; width: 100%; max-height: 340px; object-fit: contain; }
    .xp-img small { position: absolute; left: 10px; bottom: 10px; font-size: 11px; background: rgba(0, 0, 0, .7); color: #fff; border-radius: 4px; padding: 2px 7px; }
    .xp-facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 12px 0 16px; }
    .xp-facts div { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border: 1px solid var(--sn-border); border-radius: 10px; }
    .xp-facts b { font-size: 18px; font-weight: 600; color: var(--sn-text); white-space: nowrap; } .xp-facts span { font-size: 11px; color: var(--sn-text-3); }
    .xp-l { display: block; margin-bottom: 6px; }
    .xp-row { display: grid; grid-template-columns: 112px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 9px 0; border-bottom: 1px solid var(--sn-border); font-size: 12.5px; }
    .xp-row:last-child { border-bottom: 0; }
    .xp-jc { font-size: 12px; padding: 3px 8px; border-radius: 6px; justify-self: start; color: #1a1a24; background: color-mix(in srgb, #ffe600 85%, transparent); font-weight: 600; }
    .xp-mid { display: flex; flex-direction: column; min-width: 0; } .xp-mid b { color: var(--sn-text); font-weight: 600; } .xp-mid small { font-size: 11px; color: var(--sn-text-3); }
    .xp-row > b { color: var(--sn-text); font-weight: 600; }
    .doc { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 12px; color: var(--sn-text-2); }
    .doc mat-icon { font-size: 15px; width: 15px; height: 15px; } .doc span { flex: 1; min-width: 0; } .doc b { white-space: nowrap; color: var(--sn-text); }
    .tl { margin: 4px 0 12px; }
    .tl-track { position: relative; height: 44px; margin: 0 18px; }
    .tl-track::before { content: ''; position: absolute; left: -18px; right: -18px; top: 50%; height: 1px; background: var(--sn-border-strong); }
    .tl-dot { position: absolute; top: 50%; transform: translate(-50%, -50%); border-radius: 50%; background: color-mix(in srgb, #ffe600 30%, transparent);
      border: 1.5px solid #e0b000; transition: opacity .2s, background .2s; cursor: default; }
    .tl-dot:hover, .tl-dot.hl { background: #ffe600; }
    .tl-dot.dim { opacity: .25; }
    .tl-ends { display: flex; justify-content: space-between; font-size: 11px; color: var(--sn-text-3); }
    .r { text-align: right; }
    tr.hl td { background: color-mix(in srgb, var(--sn-accent) 18%, transparent); } tr.dim td { opacity: .35; }
    .why { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 16px; }
    .steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
    .steps li { display: flex; gap: 10px; align-items: flex-start; font-size: 12.5px; line-height: 1.55; color: var(--sn-text-2); }
    .st-ic { flex: none; width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; background: color-mix(in srgb, #ffe600 12%, transparent); }
    .st-ic mat-icon { font-size: 15px; width: 15px; height: 15px; color: #ffe600; }
    .steps b, .box b { display: block; font-size: 12px; color: var(--sn-text); }
    .box { padding: 10px 12px; border: 1px solid var(--sn-border); border-radius: 10px; font-size: 12.5px; line-height: 1.55; color: var(--sn-text-2); margin-bottom: 10px; }
    .box.act { border-left: 3px solid var(--sn-accent); }
    @media (max-width: 1300px) { .why { grid-template-columns: minmax(0, 1fr); }
      .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  `],
})
export class WarrantyCaseFile {
  readonly caseId = input.required<string>();
  /** Hide the title block when the host already shows it (Triage). */
  readonly showHeader = input(true);
  /** Hide the four headline facts when the host shows them itself. */
  readonly showFacts = input(true);
  private readonly s = inject(WarrantyStore);
  private readonly data = computed(() => this.s.data() as WData);
  protected readonly inr = inr;
  protected readonly num = num;
  protected readonly lakh = lakh;

  /** The selected exhibit; cleared whenever another case is opened. */
  protected readonly picked = linkedSignal({ source: () => this.caseId(), computation: () => -1 });
  protected readonly marked = computed(() => (this.picked() < 0 ? null : new Set(this.file().c.ev[this.picked()]?.jcs)));

  /** The exhibit opened in the side sheet, with the claims it was filed against. */
  protected readonly exhibit = computed(() => {
    const i = this.picked(), c = this.file().c, e = c.ev[i];
    if (!e) return null;
    const ids = new Set(e.jcs), rows = c.claims.filter((r) => ids.has(r.jc));
    return { e, rows, amt: rows.reduce((t, r) => t + r.amt, 0) };
  });

  protected readonly file = computed(() => {
    const def = CASE_DEFS.find((d) => d.id === this.caseId()) ?? CASE_DEFS[0];
    const c = this.data().cases[def.id];
    const times = c.claims.map((r) => +new Date(r.iso));
    const t0 = Math.min(...times), span = Math.max(Math.max(...times) - t0, 864e5 * 20), max = Math.max(...c.claims.map((r) => r.amt));
    return {
      def, c, color: LEVEL_COLOR[def.lvl], level: LEVEL_NAME[def.lvl], one: def.one(c), steps: def.steps(c),
      dealers: c.dealer.map((x) => 'Dealer ' + x).join(', '),
      facts: [
        [String(c.n), 'claims'], [String(c.nch), 'different vehicles'], [lakh(c.amt), 'approved value'],
        [reuseFact(c)[0], `${reuseFact(c)[1]} · ${c.d0}${c.d0 !== c.d1 ? ' to ' + c.d1 : ''}`],
      ],
      timeline: c.claims.map((r, i) => ({ jc: r.jc, x: ((times[i] - t0) / span) * 100, r: 5 + Math.sqrt(r.amt / max) * 7, title: `${r.date} · JC ${r.jc} · ${inr(r.amt)}` })),
    };
  });

  protected letter(i: number) { return String.fromCharCode(65 + i); }
  protected icon(agent: string) {
    const k = agent.toLowerCase();
    return k.startsWith('vision') ? 'image_search' : k.startsWith('document') ? 'description' : k.startsWith('pattern') ? 'query_stats'
      : k.startsWith('network') ? 'hub' : k.startsWith('intake') ? 'folder_open' : 'balance';
  }
}
