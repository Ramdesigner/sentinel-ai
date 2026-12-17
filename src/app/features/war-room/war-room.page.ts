import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { SnModal } from '../../shared/modal';
import { ChartTokens, barOption } from '../../shared/charts/chart';
import { G, moduleOf } from '../../core/palette';
import { CASES, ENTITIES, MODULES_RAW, PROACTIVE_ALERTS } from '../../data/sentinel.data';

interface FeedItem { key: number; alert: any; fresh: boolean }

/** Entity risk colour — original thresholds: ≥70 danger, ≥50 warning, else success. */
function pulseColor(risk: number): string {
  return risk >= 70 ? G.red : risk >= 50 ? G.amber : G.green;
}
/** Feed severity colour — original: critical → danger, high → orange, else warning. */
function feedColor(sev: string): string {
  return sev === 'critical' ? G.red : sev === 'high' ? G.orange : G.amber;
}

/** Split an alert's detail text into sentences (keeps "Pvt. Ltd." etc. intact). */
function sentences(text: string): string[] {
  return String(text || '')
    .split(/(?<!\b(?:Pvt|Ltd|No|Rs|Dr|Mr|Ms|vs))(?<=\.)\s+(?=[A-Z'₹\d])/)
    .map((x) => x.trim().replace(/\.$/, ''))
    .filter(Boolean);
}

/** Sentinel War Room — Real-Time Integrity Operations Center (original `gc`, screen "warroom"). */
@Component({
  selector: 'sn-war-room-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...SN_UI, SnModal],
  template: `
    <div class="sn-page">
      <!-- Ops-centre header card -->
      <section class="hero sn-card sn-enter">
        <div class="hero__radar" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="56" class="ring" />
            <circle cx="60" cy="60" r="38" class="ring" />
            <circle cx="60" cy="60" r="20" class="ring" />
            <line x1="4" y1="60" x2="116" y2="60" class="ring" />
            <line x1="60" y1="4" x2="60" y2="116" class="ring" />
            <g class="sweep"><path d="M60 60 L60 4 A56 56 0 0 1 108.5 32 Z" /></g>
            @for (b of blips; track b.id) {
              <circle [attr.cx]="b.x" [attr.cy]="b.y" r="3.5" [attr.fill]="b.color" class="blip" [style.animation-delay.ms]="b.delay" />
            }
          </svg>
        </div>
        <div class="hero__text">
          <div class="hero__title">
            <h1>Sentinel War Room</h1>
            <span class="sn-chip sn-chip--sm" [style.--c]="G.red"><span class="sn-dot sn-dot--pulse" [style.--c]="G.red"></span>Live</span>
          </div>
          <p>Real-Time Integrity Operations Center · Apex Group</p>
          <div class="hero__status">
            <span class="sn-dot" [style.--c]="G.green"></span>
            <span class="sn-overline">Live · all {{ moduleCount }} modules streaming</span>
          </div>
        </div>
        <div class="hero__clock">
          <div class="clock sn-mono">{{ time() }}</div>
          <div class="sn-xs sn-muted">{{ date() }}</div>
        </div>
      </section>

      <!-- KPIs -->
      <div class="sn-kpis">
        @for (k of kpis; track k.label; let i = $index) {
          <sn-stat class="sn-enter" [style.--i]="i + 1" [label]="k.label" [icon]="k.icon" [color]="k.color"
                   [value]="k.value" [sub]="k.sub" [colorValue]="k.color === G.red" [subColor]="k.color === G.red ? k.color : ''" />
        }
      </div>

      <div class="row">
        <!-- Live feed -->
        <section class="sn-card sn-enter" style="--i: 4">
          <div class="sn-card__head">
            <mat-icon class="sm hic">sensors</mat-icon>
            <span class="sn-card__title">Live Feed</span>
            <span class="sn-chip sn-chip--sm" [style.--c]="G.red"><span class="sn-dot sn-dot--pulse" [style.--c]="G.red"></span>Live</span>
          </div>
          <div class="feed">
            @for (f of feed(); track f.key; let i = $index) {
              <div class="feed__item" [class.fresh]="f.fresh" [class.init]="!f.fresh" [style.animation-delay.ms]="f.fresh ? 0 : i * 70"
                   (click)="selAlert.set(f.alert)" (keydown.enter)="selAlert.set(f.alert)" tabindex="0" role="button">
                <span class="sn-avatar-icon xs" [style.--c]="color(f.alert.severity)">
                  <mat-icon>{{ mod(f.alert.module).icon }}</mat-icon>
                </span>
                <div class="feed__body">
                  <div class="feed__title">{{ f.alert.title }}</div>
                  <div class="feed__meta">
                    <span class="sn-mono">{{ f.alert.time }}</span>
                    <span class="sn-chip sn-chip--sm" [style.--c]="color(f.alert.severity)">{{ sevLabel(f.alert.severity) }}</span>
                    <span class="sn-mono sn-faint">{{ f.alert.entity }}</span>
                  </div>
                </div>
                <mat-icon class="feed__chev">chevron_right</mat-icon>
              </div>
            }
          </div>
        </section>

        <!-- Entity risk pulse -->
        <section class="sn-card sn-enter" style="--i: 5">
          <div class="sn-card__head">
            <mat-icon class="sm hic">vital_signs</mat-icon>
            <span class="sn-card__title">Entity Risk</span>
            <span class="sn-xs sn-faint">click a bar to open</span>
          </div>
          <sn-chart class="pulse" [options]="pulseOpts" [height]="300" (chartClick)="openEntity($event)" />
        </section>
      </div>

      <!-- ───────────── Live-feed alert popup ───────────── -->
      @if (selAlert(); as a) {
        <sn-modal [open]="true" (close)="selAlert.set(null)" [icon]="mod(a.module).icon" [color]="color(a.severity)" [title]="a.title"
          [subtitle]="a.id + ' · ' + a.time + ' · ' + entityName(a.entity)" [width]="900">
          <div modal-badges>
            <span class="sn-chip sn-chip--sm" [style.--c]="color(a.severity)">{{ sevLabel(a.severity) }}</span>
            <sn-module-chip [module]="a.module" [small]="true" />
          </div>
          @let e = entityOf(a.entity);
          <div class="pm-stats">
            <div class="pm-stat"><span class="pm-l">Entity</span><span class="pm-t">{{ e ? e.name : 'All entities' }}</span><span class="pm-s sn-mono">{{ a.entity }}</span></div>
            @if (e) {
              <div class="pm-stat"><span class="pm-l">Entity risk score</span><span class="pm-v" [style.color]="e.color">{{ e.risk }}</span><span class="pm-s">out of 100</span></div>
              <div class="pm-stat"><span class="pm-l">Open alerts at entity</span><span class="pm-v">{{ e.alerts }}</span><span class="pm-s">{{ e.critical }} critical</span></div>
            }
            <div class="pm-stat"><span class="pm-l">Module</span><span class="pm-t">{{ mod(a.module).name }}</span><span class="pm-s">{{ mod(a.module).rules }} detection rules</span></div>
          </div>
          <div class="sn-card pm-card pm-mb">
            <div class="sn-card__head"><span class="sn-card__title">What Sentinel saw</span><span class="sn-chip sn-chip--sm sn-chip--outline">{{ alertFacts(a).facts.length }}</span></div>
            <ul class="pm-signals">
              @for (s of alertFacts(a).facts; track $index) { <li><span class="sn-dot" [style.--c]="color(a.severity)"></span>{{ s }}</li> }
            </ul>
          </div>
          <div class="sn-card pm-card pm-action" [style.--c]="color(a.severity)">
            <span class="pm-action-ic"><mat-icon class="fill">{{ a.severity === 'critical' ? 'front_hand' : a.severity === 'info' ? 'info' : 'assignment_ind' }}</mat-icon></span>
            <div>
              <div class="sn-label">Recommended action</div>
              <div class="pm-action-t">{{ alertFacts(a).action }}</div>
            </div>
          </div>
          <div modal-footer>
            @if (e) { <button class="sn-btn" (click)="selAlert.set(null); selEntity.set(e.id)"><mat-icon>domain</mat-icon>Open {{ e.id }}</button> }
            <button class="sn-btn sn-btn--filled" (click)="selAlert.set(null)">Close</button>
          </div>
        </sn-modal>
      }

      <!-- ───────────── Entity popup (from the pulse chart) ───────────── -->
      @if (entityOf(selEntity()); as e) {
        <sn-modal [open]="true" (close)="selEntity.set(null)" icon="domain" [color]="e.color" [title]="e.name" [subtitle]="e.id + ' · entity risk pulse'" [width]="900">
          <div modal-badges>
            <span class="sn-chip sn-chip--sm" [style.--c]="e.color">{{ e.risk >= 70 ? 'High' : e.risk >= 50 ? 'Elevated' : 'Contained' }} risk</span>
          </div>
          <div class="pm-stats">
            <div class="pm-stat"><span class="pm-l">Risk score</span><span class="pm-v" [style.color]="e.color">{{ e.risk }}</span><span class="pm-s">out of 100</span></div>
            <div class="pm-stat"><span class="pm-l">Total alerts</span><span class="pm-v">{{ e.alerts }}</span><span class="pm-s">open at this entity</span></div>
            <div class="pm-stat"><span class="pm-l">Critical</span><span class="pm-v" style="color: var(--g-red)">{{ e.critical }}</span><span class="pm-s">{{ ((e.critical / e.alerts) * 100).toFixed(0) }}% of its alerts</span></div>
            <div class="pm-stat"><span class="pm-l">Auto-disposed</span><span class="pm-v" style="color: var(--g-green)">{{ e.auto }}</span><span class="pm-s">handled without a human</span></div>
          </div>
          <div class="sn-card pm-card">
            <div class="sn-card__head"><span class="sn-card__title">Live signals and cases</span></div>
            @for (x of entityAlerts(e.id); track x.id) {
              <button class="ent-row" (click)="selEntity.set(null); selAlert.set(x)">
                <span class="sn-dot" [style.--c]="color(x.severity)"></span>
                <span class="ent-row__t">{{ x.title }}</span>
                <span class="sn-mono sn-xs sn-faint">{{ x.time }}</span>
              </button>
            }
            @for (c of entityCases(e.id); track c.id) {
              <div class="ent-row ent-row--case">
                <mat-icon class="xs">work</mat-icon>
                <span class="ent-row__t">{{ c.subject }}</span>
                <span class="sn-mono sn-xs sn-faint">{{ c.id }} · {{ c.status }}</span>
              </div>
            }
            @if (!entityAlerts(e.id).length && !entityCases(e.id).length) {
              <p class="sn-small sn-muted">No live signals or open cases for this entity right now.</p>
            }
          </div>
          <div modal-footer>
            <button class="sn-btn" (click)="selEntity.set(null)">Close</button>
            <button class="sn-btn" [disabled]="entityIndex() <= 0" (click)="stepEntity(-1)"><mat-icon>chevron_left</mat-icon>Previous</button>
            <button class="sn-btn" [disabled]="entityIndex() >= entities.length - 1" (click)="stepEntity(1)">Next<mat-icon>chevron_right</mat-icon></button>
          </div>
        </sn-modal>
      }
    </div>
  `,
  styles: `
    .hic { color: var(--sn-text-2); }

    /* Header card */
    .hero { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 16px; margin-bottom: 16px; padding: 14px 18px; }
    .hero__radar svg { width: 64px; height: 64px; display: block; }
    .ring { fill: none; stroke: var(--sn-border-strong); stroke-width: 1; }
    .sweep { transform-origin: 60px 60px; animation: sn-spin 4s linear infinite; }
    .sweep path { fill: color-mix(in srgb, var(--sn-text) 6%, transparent); }
    .blip { animation: blip 4s ease-out infinite; }
    @keyframes blip { 0%, 100% { opacity: .35; } 10% { opacity: 1; } 60% { opacity: .55; } }
    .hero__title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .hero h1 { font: 600 20px/1.25 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); }
    .hero p { margin-top: 2px; color: var(--sn-text-2); font-size: 12.5px; }
    .hero__status { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
    .hero__clock { text-align: right; }
    .clock { font-size: 20px; font-weight: 500; letter-spacing: .02em; color: var(--sn-text); line-height: 1.2; font-feature-settings: 'tnum'; }
    @media (max-width: 760px) {
      .hero { grid-template-columns: auto minmax(0, 1fr); }
      .hero__clock { grid-column: 1 / -1; text-align: left; }
    }

    .row { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 12px; align-items: start; }
    @media (max-width: 1100px) { .row { grid-template-columns: minmax(0, 1fr); } }

    /* Feed */
    .feed { display: flex; flex-direction: column; }
    .feed__item { display: flex; gap: 10px; align-items: flex-start; padding: 9px 4px; border-bottom: 1px solid var(--sn-border); }
    .feed__item.init { animation: sn-fade-up .45s var(--sn-ease-emph) both; }
    .feed__item:last-child { border-bottom: 0; }
    .feed__item.fresh { animation: feedIn .7s var(--sn-ease-emph) both; }
    @keyframes feedIn {
      0% { opacity: 0; transform: translateY(-8px); background: var(--sn-surface-2); }
      40% { opacity: 1; transform: none; }
      100% { background: transparent; }
    }
    .feed__body { flex: 1; min-width: 0; }
    .feed__title { font-size: 13px; color: var(--sn-text); line-height: 1.4; }
    .feed__meta { display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: 11px; color: var(--sn-text-3); flex-wrap: wrap; }

    .feed__item { cursor: pointer; border-radius: 8px; outline: none; transition: background .15s; }
    .feed__item:hover, .feed__item:focus-visible { background: var(--sn-hover); }
    .feed__chev { flex: none; align-self: center; font-size: 18px; width: 18px; height: 18px; color: var(--sn-text-3); opacity: 0; transition: opacity .15s; }
    .feed__item:hover .feed__chev { opacity: 1; }
    .pulse { cursor: pointer; }

    /* Detail popups (mirror predictive .pm-*) */
    .pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1px; background: var(--sn-border); border: 1px solid var(--sn-border); border-radius: 12px; overflow: hidden; margin-bottom: 12px; }
    .pm-stat { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; background: var(--sn-surface); min-width: 0; }
    .pm-l { font-size: 12px; color: var(--sn-text-2); }
    .pm-v { font: 600 24px/1.15 var(--sn-font-display); letter-spacing: -.02em; color: var(--sn-text); font-feature-settings: 'tnum'; }
    .pm-t { font: 600 15px/1.3 var(--sn-font-display); letter-spacing: -.01em; color: var(--sn-text); }
    .pm-s { font-size: 11.5px; color: var(--sn-text-3); }
    .pm-card { box-shadow: none; min-width: 0; }
    .pm-mb { margin-bottom: 12px; }
    .pm-signals { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .pm-signals li { display: flex; align-items: center; gap: 10px; font-size: 13px; line-height: 1.45; color: var(--sn-text); padding: 8px 10px; border-radius: 8px; background: var(--sn-surface-2); }
    .pm-signals .sn-dot { flex: none; }
    .pm-action { display: flex; gap: 12px; align-items: center; border-color: color-mix(in srgb, var(--c) 28%, var(--sn-border)); background: color-mix(in srgb, var(--c) 5%, var(--sn-surface)); }
    .pm-action-ic { width: 36px; height: 36px; flex: none; border-radius: 10px; display: grid; place-items: center; color: #fff; background: var(--c); }
    .pm-action-ic mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .pm-action-t { font: 600 15px/1.35 var(--sn-font-display); color: var(--sn-text); margin-top: 2px; }
    .ent-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 0; border: 0; border-top: 1px solid var(--sn-border); background: none; font: inherit; text-align: left; color: var(--sn-text); cursor: pointer; }
    .sn-card__head + .ent-row { border-top: 0; }
    .ent-row:hover .ent-row__t { text-decoration: underline; text-underline-offset: 2px; }
    .ent-row--case { cursor: default; }
    .ent-row--case:hover .ent-row__t { text-decoration: none; }
    .ent-row--case .mat-icon { color: var(--sn-text-2); }
    .ent-row__t { flex: 1; min-width: 0; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  `,
})
export class WarRoomPage {
  protected readonly G = G;

  protected readonly kpis = [
    { label: 'Total Alerts Today', value: 47, color: G.blue, icon: 'notifications_active', sub: '+12 overnight' },
    { label: 'Critical Flags', value: 8, color: G.red, icon: 'crisis_alert', sub: '2 new since 6AM' },
    { label: 'AI Triaged Today', value: 38, color: G.indigo, icon: 'smart_toy', sub: '81% auto-processed' },
  ];

  protected readonly moduleCount = Object.keys(MODULES_RAW).length;

  protected readonly entities = ENTITIES.map((e: any) => ({ ...e, color: pulseColor(e.risk) }));
  /** Radar blips — one per entity, distance from centre by risk (riskier = closer). */
  protected readonly blips = this.entities.map((e: any, i: number) => {
    const ang = (i / this.entities.length) * Math.PI * 2 - Math.PI / 2;
    const r = 8 + (1 - e.risk / 100) * 70;
    return {
      id: e.id,
      x: 60 + Math.cos(ang) * Math.min(r, 52),
      y: 60 + Math.sin(ang) * Math.min(r, 52),
      color: e.color,
      // light up roughly when the sweep passes (sweep starts at 12 o'clock, 3.2 s per turn)
      delay: (i / this.entities.length) * 3200,
    };
  });

  /** Entity risk scores, coloured by threshold, with the ≥ 70 line marked. */
  private readonly pulseBase = barOption(
    this.entities.map((e: any) => ({ label: e.id, value: e.risk, color: e.color })),
    G.blue,
    { barWidth: 28, gradient: false },
  );
  protected readonly pulseOpts = (t: ChartTokens) => {
    const o: any = this.pulseBase(t);
    o.yAxis = { ...o.yAxis, max: 100 };
    o.tooltip = {
      ...o.tooltip,
      formatter: (ps: any) => {
        const e = this.entities[(Array.isArray(ps) ? ps[0] : ps).dataIndex];
        return `<b>${e.name}</b><br/>Risk ${e.risk} · ${e.alerts} alerts · ${e.critical} critical`;
      },
    };
    o.series[0].markLine = {
      symbol: 'none', silent: true,
      lineStyle: { color: t.alpha(t.color(G.red), 0.6), type: [4, 4], width: 1 },
      label: { formatter: '70', color: t.text3, fontSize: 10.5, position: 'end' },
      data: [{ yAxis: 70 }],
    };
    return o;
  };

  // Live feed: original shows PROACTIVE_ALERTS.slice(0, 5); we stream the rest in, newest on top.
  /** Alerts not currently on screen, oldest-dropped first — keeps the visible feed free of duplicates. */
  private pending: any[] = PROACTIVE_ALERTS.slice(5);
  private keySeq = 5;
  protected readonly feed = signal<FeedItem[]>(PROACTIVE_ALERTS.slice(0, 5).map((a: any, i: number) => ({ key: i, alert: a, fresh: false })));

  // Live clock
  private readonly now = signal(new Date());
  protected readonly time = computed(() => this.now().toLocaleTimeString('en-IN', { hour12: false }));
  protected readonly date = computed(() =>
    this.now().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  );

  constructor() {
    const clock = setInterval(() => this.now.set(new Date()), 1000);
    const stream = setInterval(() => this.pushFeed(), 4200);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(clock);
      clearInterval(stream);
    });
  }

  // ── Popups ───────────────────────────────────────────────────────────────
  /** Live-feed alert whose popup is open. Stored as the object so the stream can't swap it out. */
  protected readonly selAlert = signal<any | null>(null);
  /** Entity id whose popup is open (from the pulse chart). */
  protected readonly selEntity = signal<string | null>(null);
  protected readonly entityIndex = computed(() => this.entities.findIndex((e: any) => e.id === this.selEntity()));

  protected openEntity(p: any) {
    const e = this.entities[p?.dataIndex];
    if (e) this.selEntity.set(e.id);
  }
  protected stepEntity(d: number) {
    const e = this.entities[this.entityIndex() + d];
    if (e) this.selEntity.set(e.id);
  }
  protected entityOf(id: string | null) { return id ? this.entities.find((e: any) => e.id === id) ?? null : null; }
  protected entityName(id: string) { return this.entityOf(id)?.name ?? (id === 'ALL' ? 'All entities' : id); }
  protected entityAlerts(id: string) { return PROACTIVE_ALERTS.filter((a: any) => a.entity === id); }
  protected entityCases(id: string) { return CASES.filter((c: any) => c.entity === id); }

  private factsCache = new Map<string, { facts: string[]; action: string }>();
  /** Detail text as bullet facts; a "Recommend …" sentence becomes the action, else one by severity. */
  protected alertFacts(a: any) {
    let r = this.factsCache.get(a.id);
    if (!r) {
      const all = sentences(a.detail);
      const rec = all.find((x) => /^Recommend/i.test(x));
      const fallback: Record<string, string> = {
        critical: 'Hold the transaction and escalate to the investigation team',
        high: 'Assign an investigator to review today',
        medium: 'Review within 48 hours',
        info: 'No action needed. Logged for audit',
      };
      r = {
        facts: all.filter((x) => x !== rec),
        action: rec ? rec.replace(/^Recommend\s+/i, '').replace(/^./, (c) => c.toUpperCase()) : (fallback[a.severity] ?? 'Review the alert'),
      };
      this.factsCache.set(a.id, r);
    }
    return r;
  }

  protected color(sev: string) { return feedColor(sev); }
  protected mod(key: string) { return moduleOf(key); }
  protected sevLabel(sev: string) { return sev ? sev.charAt(0).toUpperCase() + sev.slice(1) : sev; }

  private pushFeed() {
    const alert = this.pending.shift();
    if (!alert) return;
    this.feed.update((f) => {
      const dropped = f[f.length - 1];
      if (dropped) this.pending.push(dropped.alert);
      return [{ key: this.keySeq++, alert, fresh: true }, ...f.slice(0, 4)];
    });
  }
}
