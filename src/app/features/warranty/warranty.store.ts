import { Injectable, computed, signal } from '@angular/core';
import {
  ACTION_NAMES, AGENT_ORDER, AgentId, CASE_DEFS, DEALER_NAME, Level, WAgent, WData, WNode, buildAgents, inr, lakh,
} from './warranty.data';

export type WView = 'overview' | 'network' | 'cases' | 'patterns' | 'actions';

export type Drill =
  | { kind: 'list'; title: string; sub: string; claims: WNode[] }
  | { kind: 'claim'; node: WNode }
  | { kind: 'cluster'; index: number };

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Warranty state. Root-provided, so approvals and agent runs survive switching module tabs. */
@Injectable({ providedIn: 'root' })
export class WarrantyStore {
  readonly data = signal<WData | null>(null);
  readonly failed = signal(false);
  readonly view = signal<WView>('overview');
  readonly caseId = signal('heoc');
  readonly drill = signal<Drill | null>(null);
  readonly approved = signal<ReadonlySet<number>>(new Set());

  /** The agents scan the claims live the first time the module opens; Reset replays the run. */
  readonly ran = signal<ReadonlySet<AgentId>>(new Set());
  readonly current = signal<AgentId | null>(null);
  readonly progress = signal(0);
  readonly console = signal<string[]>(['orchestrator › six agents standing by']);

  readonly agents = computed<WAgent[]>(() => (this.data() ? buildAgents(this.data()!) : []));

  private queue: AgentId[] = [];
  private busy = false;
  private run = 0;
  private loading = false;
  private started = false;

  async load() {
    if (this.data() || this.loading) return;
    this.loading = true;
    this.failed.set(false);
    try {
      const res = await fetch(new URL('warranty/data.json', document.baseURI));
      if (!res.ok) throw new Error(String(res.status));
      const D: WData = await res.json();
      D.acts.forEach((a, i) => (a.name = ACTION_NAMES[i]));
      this.data.set(D);
    } catch {
      this.failed.set(true);
    } finally {
      this.loading = false;
    }
  }

  /** Load the register, then run every agent once per session so the scan plays. */
  async open() {
    await this.load();
    if (this.data() && !this.started) {
      this.started = true;
      this.runAll();
    }
  }

  has(id: AgentId) { return this.ran().has(id); }

  clusterName(i: number): string {
    const D = this.data()!, c = D.clusters[i];
    if (c.case) return CASE_DEFS.find((d) => d.id === c.case)!.t;
    const count: Record<number, number> = {};
    D.nodes.forEach((n) => { if (n.c === i) count[n.k] = (count[n.k] ?? 0) + 1; });
    return D.cats[+Object.keys(count).sort((a, b) => count[+b] - count[+a])[0]] + ' cluster';
  }

  clusterLevel(i: number): Level {
    const id = this.data()!.clusters[i].case;
    return id ? CASE_DEFS.find((d) => d.id === id)!.lvl : 'o';
  }

  date(n: WNode): string {
    return new Date(+new Date(this.data()!.t0) + n.x * 864e5).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  openList(title: string, match: (n: WNode) => boolean, sub = 'Flagged claims are listed first.') {
    const claims = this.data()!.nodes.filter(match).sort((a, b) => b.n - a.n || b.a - a.a);
    this.drill.set({ kind: 'list', title, sub, claims });
  }

  openCase(id: string) {
    this.drill.set(null);
    this.caseId.set(id);
    this.view.set('cases');
  }

  tooltipFor(n: WNode) { return `<b>JC ${n.j}</b> · ${DEALER_NAME[n.d]}<br>${this.date(n)} · ${inr(n.a)}<br>${n.n} red flag${n.n === 1 ? '' : 's'}`; }

  // ── approvals ────────────────────────────────────────────────────────────
  toggleApproval(i: number) {
    this.approved.update((s) => {
      const next = new Set(s);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  }

  // ── agent run ────────────────────────────────────────────────────────────
  reset() {
    this.run++;
    this.queue = [];
    this.busy = false;
    this.current.set(null);
    this.progress.set(0);
    this.ran.set(new Set());
    this.approved.set(new Set());
    this.drill.set(null);
    this.view.set('overview');
    this.console.set(['orchestrator › agents idle · run one, or run all']);
  }

  runAll() {
    if (this.ran().size === AGENT_ORDER.length) this.reset();
    AGENT_ORDER.forEach((id) => this.dispatch(id));
  }

  /** Queue an agent, and first any agent it depends on. */
  dispatch(id: AgentId) {
    const need: AgentId[] = [];
    const add = (x: AgentId) => {
      this.agents().find((a) => a.id === x)!.dep.forEach(add);
      if (!this.has(x) && x !== this.current() && !this.queue.includes(x) && !need.includes(x)) need.push(x);
    };
    add(id);
    this.queue.push(...need);
    this.view.set('overview');
    void this.pump();
  }

  private log(line: string) { this.console.update((c) => [...c.slice(-2), line]); }

  private async pump() {
    if (this.busy) return;
    this.busy = true;
    const run = this.run;
    while (this.queue.length && run === this.run) {
      const agent = this.agents().find((a) => a.id === this.queue[0])!;
      this.queue.shift();
      this.current.set(agent.id);
      this.progress.set(0);
      this.log(`orchestrator › dispatching ${agent.name}`);
      for (let i = 0; i < agent.log.length; i++) {
        await sleep(440);
        if (run !== this.run) return;
        this.log(`${agent.id} › ${agent.log[i]}`);
        this.progress.set((i + 1) / agent.log.length);
      }
      await sleep(500);
      if (run !== this.run) return;
      this.ran.update((s) => new Set(s).add(agent.id));
      this.current.set(null);
    }
    if (run === this.run) this.busy = false;
  }

  money = lakh;
}
