import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import {
  ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked, viewChild,
} from '@angular/core';
import { SN_UI } from '../../shared/ui';
import { G, MODULES, remap } from '../../core/palette';
import { TriageIntent, UiState } from '../../core/ui-state.service';
import { CALENDAR_BY_ALERT, TRIAGE_ITEMS, TRIAGE_STEPS } from '../../data/sentinel.data';
import { AGENT_ICONS, AGENT_NAMES, AGENT_TOOLS, TabId, detailTabs, docsOf, emailsOf, queueColor } from './triage.lib';
import { TriQueue } from './components/triage-queue.component';
import { LogLine, TriPipeline } from './components/agent-pipeline.component';
import { TriCaseSummary } from './components/case-summary.component';
import { TriStatementPanel } from './components/statement-panel.component';
import { SnTriggerBadge } from '../../shared/integrity-ui';
import { TriAsk } from './components/ask-tab.component';
import { TriEmails } from './components/emails-tab.component';
import { TriDocs } from './components/docs-tab.component';
import { TriGraph } from './components/graph-tab.component';
import { WarrantyTriageCase } from '../warranty/triage-case.component';
import { WarrantyStrip } from '../warranty/strip.component';
import { WarrantySummary } from '../warranty/summary.view';
import { WarrantyDrill } from '../warranty/drill.component';
import { WarrantyStore } from '../warranty/warranty.store';
import { WARRANTY_MODULE, warrantyTriageItems } from '../warranty/warranty.data';
import { TriChecks, TriCoi, TriCopilot, TriFlags, TriTimeline, TriTxns } from './components/detail-tabs.component';

type StageState = 'todo' | 'active' | 'done';
const TOUR: TabId[] = ['docs', 'emails', 'graph', 'timeline', 'summary'];
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Triage (original screen id "command") — on-demand agentic casework, as an inbox:
 * left = ranked case list; right = one case workspace (header → 4-step progress → intro / live run / tabs).
 * The SUTRADHAR agent list + full log live in the "Agent activity" tab.
 */
@Component({
  selector: 'sn-triage-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ...SN_UI, TriQueue, TriPipeline, WarrantyTriageCase, WarrantyStrip, WarrantySummary, WarrantyDrill,
    TriCaseSummary, TriStatementPanel, SnTriggerBadge, TriAsk, TriEmails, TriDocs, TriGraph, TriTimeline, TriFlags, TriChecks, TriCoi, TriTxns, TriCopilot,
  ],
  templateUrl: './triage.page.html',
  styleUrl: './triage.page.scss',
})
export class TriagePage {
  private ui = inject(UiState);
  private warranty = inject(WarrantyStore);
  /** The four core modules plus Warranty, whose cases come from the warranty claim register. */
  readonly allItems = computed<Record<string, any[]>>(() => {
    const D = this.warranty.data();
    return { ...(TRIAGE_ITEMS as Record<string, any[]>), warranty: D ? warrantyTriageItems(D) : [] };
  });
  readonly items = TRIAGE_ITEMS as Record<string, any[]>;
  readonly indigo = G.indigo;
  readonly amber = G.amber;
  readonly red = G.red;
  readonly agentNames = AGENT_NAMES;
  readonly agentIcons = AGENT_ICONS;
  readonly agentTools = AGENT_TOOLS;
  readonly G = G;
  qc = queueColor;
  rc = remap;

  // ── selection ──
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  /** The module comes from the address (?module=…), set by the Triage sub-menu in the sidebar. */
  private qModule = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('module'))), { initialValue: this.route.snapshot.queryParamMap.get('module') });
  module = signal<string>(this.validModule(this.route.snapshot.queryParamMap.get('module')) ?? 'p2p');
  selIdx = signal<number | null>(null);
  mod = computed(() => MODULES[this.module()] ?? (WARRANTY_MODULE as any));
  queue = computed(() => this.allItems()[this.module()] || []);
  item = computed(() => { const i = this.selIdx(); return i === null ? null : this.queue()[i] ?? null; });
  steps = computed(() => (TRIAGE_STEPS[this.module()] || []) as { l: string; c: string }[]);
  tabs = computed(() => detailTabs(this.item()?.module ?? this.module(), this.item()));

  // ── run state ──
  // ── Resizable case list (drag the divider; drag to the far left or double-click to hide it) ──
  private readonly Q_MIN = 220;
  private readonly Q_MAX = 560;
  qw = signal(Math.min(560, Math.max(220, Number(localStorage.getItem('sn-tri-qw')) || 300)));
  qHidden = signal(localStorage.getItem('sn-tri-qh') === '1');
  dragW = signal<number | null>(null);
  /** Width the grid uses right now (live while dragging). */
  listW = computed(() => {
    const d = this.dragW();
    if (d !== null) return d;
    return this.qHidden() ? 0 : this.qw();
  });

  dragStart(e: PointerEvent) {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const w0 = this.qHidden() ? 0 : this.qw();
    const move = (ev: PointerEvent) => this.dragW.set(Math.max(0, Math.min(this.Q_MAX, w0 + ev.clientX - x0)));
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      const w = this.dragW();
      this.dragW.set(null);
      if (w === null) return;
      if (w < this.Q_MIN * 0.6) this.setHidden(true);
      else { this.setHidden(false); this.setW(Math.max(this.Q_MIN, w)); }
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  dragKey(e: KeyboardEvent) {
    const step = e.shiftKey ? 60 : 20;
    if (e.key === 'ArrowLeft') { e.preventDefault(); if (this.qw() - step < this.Q_MIN) this.setHidden(true); else this.setW(this.qw() - step); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (this.qHidden()) this.setHidden(false); else this.setW(this.qw() + step); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.toggleList(); }
  }
  toggleList() { this.setHidden(!this.qHidden()); }
  private setW(w: number) {
    const v = Math.round(Math.max(this.Q_MIN, Math.min(this.Q_MAX, w)));
    this.qw.set(v);
    localStorage.setItem('sn-tri-qw', String(v));
  }
  private setHidden(h: boolean) {
    this.qHidden.set(h);
    localStorage.setItem('sn-tri-qh', h ? '1' : '0');
  }

  running = signal(false);
  cur = signal(-1);
  done = signal<number[]>([]);
  complete = signal(false);
  log = signal<LogLine[]>([]);
  spawned = signal(false);
  unlocked = signal<Set<string> | null>(null);
  /** One-line finding behind each evidence section, written by the agent that unlocked it. */
  notes = signal<Partial<Record<string, { m: string; by: string; hot?: boolean }>>>({});
  /** Evidence sections for the live board: ready ones carry their finding, the newest one glows. */
  evidence = computed(() => {
    const n = this.notes(), last = this.lastUnlocked();
    return this.boardTabs().filter((t) => this.isUnlocked(t.id)).map((t) => ({ ...t, note: n[t.id], fresh: t.id === last }));
  });
  /** Ask and Copilot are tools, not findings — they stay off the live board. */
  private boardTabs = computed(() => this.tabs().filter((t) => t.id !== 'ask' && t.id !== 'copilot'));
  pendingCount = computed(() => this.boardTabs().length - this.evidence().length);
  private lastUnlocked = signal<string | null>(null);
  tab = signal<TabId>('summary');
  touring = signal(false);
  curAgent = computed(() => {
    const c = this.cur();
    return c < 0 ? null : { name: AGENT_NAMES[c], step: this.steps()[c]?.l ?? '', color: this.steps()[c]?.c ?? G.blue };
  });
  unlockedCount = computed(() => {
    if (!this.running() && !this.complete()) return 0;
    const u = this.unlocked();
    return u ? u.size : this.tabs().length;
  });

  /** Plain-language progress stepper: rules → agents → evidence → verdict. */
  stages = computed(() => {
    const run = this.running(), done = this.complete(), cur = this.cur();
    const n = this.steps().length, d = this.done().length;
    const ev = done ? this.tabs().length : this.unlockedCount();
    const st = (isDone: boolean, isActive: boolean): StageState => (isDone ? 'done' : isActive ? 'active' : 'todo');
    return [
      { label: 'Checks rules', sub: 'rules engine', state: st(done || this.done().includes(0), run && cur === 0) },
      { label: 'Agents investigate', sub: `${done ? n : d}/${n} agents`, state: st(done || (n > 0 && d >= n), run && cur >= 1) },
      { label: 'Evidence compiled', sub: `${ev}/${this.tabs().length} sections`, state: st(done, run && ev > 2) },
      { label: 'Verdict ready', sub: done ? 'review below' : 'risk score + actions', state: st(done, run && cur >= n - 1) },
    ];
  });

  /** Live board: one row per agent with its state, what it is doing now and what it found. */
  /** Latest lines of the run, newest last, tagged with the agent that wrote them. */
  track = computed(() => {
    const log = this.log(), done = this.done(), cur = this.cur();
    return this.steps().map((s, i) => {
      const mine = log.filter((l) => l.a === i);
      const state: StageState = done.includes(i) ? 'done' : cur === i ? 'active' : 'todo';
      const finds = mine.filter((l) => l.k === 'find');
      const spawn = finds.filter((l) => l.m.startsWith('[DRISHTI') || l.m.startsWith('[GENAI'));
      return {
        i, step: s.l, short: s.l.replace(/\s*\(.*?\)\s*/g, ' ').trim(), color: s.c, name: AGENT_NAMES[i], icon: AGENT_ICONS[i], tool: AGENT_TOOLS[i], state,
        now: [...mine].reverse().find((l) => l.k === 'step')?.m.replace(/\.\.\.$/, '…') ?? 'Starting…',
        finds: finds.filter((l) => !spawn.includes(l) && !l.m.startsWith('[SHRAVAN')),
        spawn,
      };
    });
  });
  progress = computed(() => {
    const n = this.steps().length || 1;
    return Math.round(((this.done().length + (this.cur() >= 0 && !this.done().includes(this.cur()) ? 0.5 : 0)) / n) * 100);
  });

  private runToken = 0;
  private tourTimer: ReturnType<typeof setInterval> | undefined;
  private introTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    void this.warranty.load();
    // Sidebar sub-menu → module.
    effect(() => {
      const q = this.validModule(this.qModule());
      untracked(() => { if (q && q !== this.module()) this.setModule(q); });
    });
    // Module → address, so the sidebar highlights the right module (also after a jump from another screen).
    effect(() => {
      const m = this.module();
      untracked(() => {
        if (this.qModule() !== m) this.router.navigate([], { relativeTo: this.route, queryParams: { module: m }, queryParamsHandling: 'merge', replaceUrl: true });
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.runToken++;
      clearInterval(this.tourTimer);
      clearTimeout(this.introTimer);
    });
    // Cross-screen intent (Live Monitor / Email Forensics / Alerts / Landing → Triage).
    // An effect, so intents raised while this page is already mounted are honoured too.
    effect(() => {
      const intent = this.ui.triageIntent();
      if (!intent) return;
      untracked(() => {
        this.applyIntent(intent);
        this.ui.triageIntent.set(null);
      });
    });
  }

  private applyIntent(intent: TriageIntent) {
    let mod: TriageIntent['module'] = this.items[intent.module]?.length ? intent.module : 'p2p';
    let index = Math.min(Math.max(0, intent.index ?? 0), this.items[mod].length - 1);
    if (intent.caseId) {
      for (const [m, list] of Object.entries(this.items)) {
        const i = list.findIndex((c) => c.id === intent.caseId);
        if (i >= 0) { mod = m as TriageIntent['module']; index = i; break; }
      }
    }
    this.module.set(mod);
    this.select(index);
    if (intent.autoRun) {
      this.unlocked.set(new Set(['summary', 'ask']));
      this.introTimer = setTimeout(() => { const it = this.item(); if (it) this.run(it); }, 700);
    } else if (intent.tab) {
      this.unlocked.set(null);
      this.complete.set(true);
      this.tab.set(intent.tab as TabId);
    }
  }

  private validModule(m: string | null): string | null {
    return m && (m === 'warranty' || m in this.items) ? m : null;
  }

  // ── actions ──
  setModule(id: string) {
    this.cancel();
    this.module.set(id);
    this.selIdx.set(null);
    this.resetRun();
  }

  select(i: number) {
    this.cancel();
    this.selIdx.set(i);
    this.resetRun();
  }

  goMonitor() { this.ui.go('monitor'); }

  /** Warranty only: Summary dashboard or the case list. */
  wTab = signal<'summary' | 'cases'>('summary');
  /** A case chosen from the Summary drill-down: switch to Cases and open it. */
  openWarrantyCase(key: string) {
    const i = this.queue().findIndex((q: any) => q.caseKey === key);
    this.wTab.set('cases');
    if (i >= 0) this.select(i);
  }

  isUnlocked(id: string) { if (id === 'activity') return true; const u = this.unlocked(); return !u || u.has(id); }
  isFresh(id: string) { const u = this.unlocked(); return !!u && u.has(id) && id !== 'summary' && id !== 'ask'; }

  tabLabel(id: TabId) { return id === 'activity' ? 'Agent activity' : this.tabs().find((t) => t.id === id)?.label ?? id; }

  openTab(id: TabId) {
    if (!this.isUnlocked(id)) return;
    this.stopTour();
    this.tab.set(id);
  }

  startTour() {
    this.stopTour();
    this.touring.set(true);
    let i = 0;
    this.tab.set(TOUR[0]);
    this.tourTimer = setInterval(() => {
      i++;
      if (i >= TOUR.length) this.stopTour();
      else this.tab.set(TOUR[i]);
    }, 4500);
  }

  stopTour() {
    clearInterval(this.tourTimer);
    this.touring.set(false);
  }

  /** original `mc` — SUTRADHAR 10-agent run simulation. */
  async run(d: any) {
    if (this.running()) return;
    const token = ++this.runToken;
    const alive = () => token === this.runToken;
    this.stopTour();
    this.running.set(true);
    this.cur.set(0);
    this.done.set([]);
    this.complete.set(false);
    this.log.set([]);
    this.tab.set('summary');
    this.unlocked.set(new Set(['summary', 'ask']));
    this.spawned.set(false);
    this.lastUnlocked.set(null);
    this.notes.set({
      summary: { m: 'Builds as each agent reports', by: 'PRAGYA' },
    });

    const E = (TRIAGE_STEPS[d.module] || []) as { l: string; c: string }[];
    const note = (id: string, m: string, by: string, hot = false) => this.notes.update((x) => ({ ...x, [id]: { m, by, hot } }));
    const unlock = (...ids: string[]) => {
      this.unlocked.update((s) => new Set([...(s ?? []), ...ids]));
      this.lastUnlocked.set(ids[ids.length - 1]);
    };
    for (let H = 0; H < E.length; H++) {
      this.cur.set(H);
      for (const msg of [`${E[H].l}...`, 'Querying...', `Processing ${d.subjectId}...`, '✓ Complete']) {
        await sleep(160);
        if (!alive()) return;
        this.push(msg, E[H].c, 'step');
      }
      const L = E[H].l;
      if (H === 0) {
        this.push(`${d.flags.length} anomalies found`, G.amber);
        note('summary', `${d.flags.length} rule anomalies · more as agents report`, 'NIYAM');
      }
      if (L.includes('Email')) {
        const n = emailsOf(d).length;
        this.push(`${n} relevant emails via Graph API`, G.red);
        note('emails', `${n} relevant emails found`, AGENT_NAMES[H] ?? 'SHRAVAN', n > 0);
        unlock('emails');
        this.push(`[SHRAVAN→tabs] Emails tab compiled \xB7 ${n} exhibits`, G.red);
      }
      if (L.includes('Doc')) {
        this.push(`${docsOf(d).length} document anomalies: hash/OCR/metadata`, G.orange);
        note('docs', `${docsOf(d).length} document anomalies · hash, OCR, metadata`, AGENT_NAMES[H] ?? 'DRISHTI', docsOf(d).length > 0);
        unlock('docs');
        if (!this.spawned()) {
          this.spawned.set(true);
          this.push('[DRISHTI→SUTRADHAR] synthetic artifacts suspected — GENAI DEEP-SCAN spawned & authorised ✓', G.pink);
          this.push('[GENAI] salary slip 96.4% synthetic \xB7 diffusion fingerprint', G.pink);
          note('docs', `${docsOf(d).length} anomalies · deep scan: salary slip 96.4% synthetic`, 'GENAI', true);
        }
      }
      if (L.includes('Calendar')) {
        this.push(`${(CALENDAR_BY_ALERT[d.id] || []).length} calendar entries checked`, G.blue);
        const cal = (CALENDAR_BY_ALERT[d.id] || []).length;
        note('timeline', cal ? `${cal} calendar entries line up with the claims` : 'No calendar entries back the claimed meetings', AGENT_NAMES[H] ?? 'SAMAY');
        unlock('timeline');
      }
      if (L.includes('COI')) {
        this.push(`COI: ${d.coi.status}`, d.coi.status.includes('NO') ? G.green : G.red);
        note('coi', d.coi.status.includes('NO') ? 'No conflict found' : 'Conflict of interest detected', AGENT_NAMES[H] ?? 'SHRAVAN', !d.coi.status.includes('NO'));
        unlock('coi');
      }
      if (L.includes('LLM')) {
        this.push('Synthesizing all sources...', G.indigo);
        note('graph', 'Relationship network mapped', 'PRAGYA');
        note('flags', `${d.flags.length} red flags ranked`, 'PRAGYA', d.flags.length > 0);
        note('checks', 'Background checks compiled', 'PRAGYA');
        note('txns', 'Payments traced and reconciled', 'PRAGYA');
        note('summary', 'Verdict drafted from all sources', 'PRAGYA');
        unlock('graph', 'flags', 'checks', 'txns');
      }
      if (L.includes('Score')) {
        this.push(`SCORE: ${d.riskScore}/100`, G.red);
        note('summary', `Risk score ${d.riskScore}/100`, 'TULA', d.riskScore >= 60);
        note('copilot', 'Ready to draft next actions', 'TULA');
        unlock('copilot');
      }
      this.done.update((x) => [...x, H]);
      await sleep(80);
      if (!alive()) return;
    }
    await sleep(300);
    if (!alive()) return;
    this.unlocked.set(null);
    this.complete.set(true);
    this.running.set(false);
    this.cur.set(-1);
    this.tab.set('summary');
  }

  private push(m: string, c: string, k: 'step' | 'find' = 'find') {
    this.log.update((x) => [...x, { m, c, k, a: this.cur(), t: new Date().toLocaleTimeString('en-IN', { hour12: false }) }]);
  }

  private cancel() {
    this.runToken++;
    this.stopTour();
    clearTimeout(this.introTimer);
  }

  private resetRun() {
    this.running.set(false);
    this.complete.set(false);
    this.done.set([]);
    this.cur.set(-1);
    this.log.set([]);
    this.spawned.set(false);
    this.tab.set('summary');
  }
}
