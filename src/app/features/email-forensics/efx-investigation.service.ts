import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { G } from '../../core/palette';
import {
  ADHOC_RULES_SEED, CUSTODIANS_SEED, Disposition, EmailAlert, PLAN_SEED, PlanStep,
} from './email-forensics.data';

export type ThreadMsg =
  | { r: 'u'; t: string; att: string[]; alert?: EmailAlert }
  | { r: 'a'; kind: 'plan'; srcAlert?: EmailAlert }
  | { r: 'a'; kind: 'results' }
  | { r: 'a'; kind: 'report'; d: Disposition };

/** State machine of the on-demand investigation (original `Nv`). Provided by EfxInvestigate. */
@Injectable()
export class EfxInvestigation {
  readonly caseId = 'EFX-2026-0' + (40 + Math.floor(Math.random() * 9));
  readonly today = new Date().toLocaleDateString('en-IN');

  readonly messages = signal<ThreadMsg[]>([]);
  readonly input = signal('');
  readonly att = signal<Record<'stmt' | 'wb', boolean>>({ stmt: false, wb: false });
  readonly busy = signal(false);
  /** Workflow step 1–5 (BRIEF … REPORT). */
  readonly step = signal(1);
  readonly custodians = signal<string[]>([]);
  readonly custInput = signal('');
  readonly rules = signal<[string, string, string][]>([]);
  readonly ruleInput = signal('');
  readonly picked = signal<Record<string, boolean>>({});
  readonly locked = signal(false);
  readonly disposition = signal<Disposition | null>(null);
  readonly plan = signal<PlanStep[]>([]);
  readonly stepInput = signal('');
  readonly allegation = signal('Kickback / gratification');
  readonly users = signal<Record<string, boolean>>({ 'r.malhotra': true, 'suresh.m@prism': true });
  readonly window = signal('90 days');

  readonly pickedCount = computed(() => Object.values(this.picked()).filter(Boolean).length);
  readonly planDone = computed(() => this.plan().filter((p) => p.st === 'done').length);

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  /** Original `jt`: clear everything for a new investigation. */
  reset() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.messages.set([]);
    this.busy.set(false);
    this.step.set(1);
    this.custodians.set([]);
    this.rules.set([]);
    this.picked.set({});
    this.locked.set(false);
    this.disposition.set(null);
    this.plan.set([]);
  }

  /** Original `Oe`: brief → plan (1s) → sweep results (2.9s). */
  start(text: string, att: string[] = [], alert?: EmailAlert) {
    if (this.busy()) return;
    if (this.messages().length) this.reset();
    this.messages.update((m) => [...m, { r: 'u', t: text, att, alert }]);
    this.busy.set(true);
    this.step.set(2);
    this.custodians.set([...CUSTODIANS_SEED]);
    this.rules.set(ADHOC_RULES_SEED.map((r) => [...r] as [string, string, string]));
    this.plan.set(PLAN_SEED.map((p) => ({ ...p })));
    this.timers.push(
      setTimeout(() => {
        this.messages.update((m) => [...m, { r: 'a', kind: 'plan', srcAlert: alert }]);
        this.step.set(3);
      }, 1000),
    );
    this.timers.push(
      setTimeout(() => {
        this.messages.update((m) => [...m, { r: 'a', kind: 'results' }]);
        this.busy.set(false);
        this.step.set(4);
        this.picked.set({ 'EM-014': true, 'EM-001': true, 'EM-003': true, 'EM-005': true });
        this.plan.update((p) => p.map((s) => (s.ag === 'HUMAN' ? s : { ...s, st: 'done' })));
      }, 2900),
    );
  }

  startFromAlert(a: EmailAlert) {
    this.start(
      `Investigate alert ${a.id} — rule ${a.rule} (${a.ruleName}) fired on ${a.who}: "${a.snip}". Establish context, pull the thread, and assess.`,
      [],
      a,
    );
  }

  private attachments(): string[] {
    const a = this.att();
    return [a.stmt && 'hdfc_stmt_mar25.pdf', a.wb && 'whistleblower.eml'].filter((x): x is string => !!x);
  }

  /** Original `ji`. */
  send(text?: string) {
    const t = (text ?? this.input()).trim();
    if (!t) return;
    this.input.set('');
    this.start(t, this.attachments());
  }

  /** Prompt builder → CREATE INVESTIGATION PLAN. */
  buildPlan() {
    const u = Object.keys(this.users()).filter((k) => this.users()[k]);
    this.start(
      `${this.allegation()} allegation — analyse mailboxes of ${u.length ? u.join(', ') : 'derived custodians'} over the last ${this.window()}; formulate rules, sweep the corpus, and prepare an investigation report.`,
      this.attachments(),
    );
  }

  analyseMailbox() {
    this.start('Full mailbox review — r.malhotra, last 90 days: baseline deviations, counterparty map, language-pattern review; report on completion.', []);
  }

  toggleAtt(k: 'stmt' | 'wb') { this.att.update((a) => ({ ...a, [k]: !a[k] })); }
  toggleUser(k: string) { this.users.update((u) => ({ ...u, [k]: !u[k] })); }

  addCustodian() {
    const v = this.custInput().trim();
    if (!v) return;
    this.custodians.update((c) => [...c, v]);
    this.custInput.set('');
  }
  addRule() {
    const v = this.ruleInput().trim();
    if (!v) return;
    this.rules.update((r) => [...r, ['AH-' + (r.length + 1), v, G.green]]);
    this.ruleInput.set('');
  }
  addStep() {
    const v = this.stepInput().trim();
    if (!v) return;
    this.plan.update((p) => [...p, { id: 'T' + (p.length + 1), l: v, ag: 'HUMAN', st: 'open' }]);
    this.stepInput.set('');
  }
  removeStep(id: string) { this.plan.update((p) => p.filter((s) => s.id !== id)); }
  toggleStep(id: string) {
    this.plan.update((p) => p.map((s) => (s.id === id ? { ...s, st: s.st === 'done' ? 'open' : 'done' } : s)));
  }
  togglePick(ex: string) {
    if (this.locked()) return;
    this.picked.update((p) => ({ ...p, [ex]: !p[ex] }));
  }
  lock() { this.locked.set(true); }
  dispose(d: Disposition) {
    this.disposition.set(d);
    this.step.set(5);
    this.messages.update((m) => [...m, { r: 'a', kind: 'report', d }]);
  }
}
