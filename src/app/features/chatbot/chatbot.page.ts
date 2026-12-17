import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, signal, viewChild,
} from '@angular/core';
import { CHAT_QA, CHAT_SOURCES } from '../../data/integrity.data';
import { SnPageHeader } from '../../shared/ui';

interface Part { text: string; ref: boolean }
interface Message { from: 'user' | 'sentinel'; parts: Part[]; sources: string[] }

const QA = CHAT_QA as [string, string, string[]][];

/** Split an answer into plain text and `[SOURCE-ID]` references. */
function toParts(text: string): Part[] {
  return text.split(/(\[[A-Z0-9-]+\])/g).filter(Boolean).map((p) => {
    const m = p.match(/^\[([A-Z0-9-]+)\]$/);
    return m ? { text: m[1], ref: true } : { text: p, ref: false };
  });
}

const reply = (text: string, sources: string[]): Message => ({ from: 'sentinel', parts: toParts(text), sources });
const question = (text: string): Message => ({ from: 'user', parts: [{ text, ref: false }], sources: [] });

/** Which prepared answer a free-text question maps to; -1 when there is none. Order matters. */
function match(text: string): number {
  const t = text.toLowerCase();
  return /e-?7730|credit manager|dsa/.test(t) ? 4
    : /why|flag/.test(t) ? 0
    : /cedar|spouse|money/.test(t) ? 1
    : /meridian|depend/.test(t) ? 2
    : /scheme|schema|open/.test(t) ? 3
    : /all|list|every|rank/.test(t) ? 5
    : -1;
}

@Component({
  selector: 'sn-chatbot-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SnPageHeader],
  templateUrl: './chatbot.page.html',
  styleUrl: './chatbot.page.scss',
})
export class ChatbotPage {
  readonly suggestions = QA.map((q) => q[0]);

  readonly messages = signal<Message[]>([
    reply('Hello. Ask me about a case, an entity or a rule. Every answer cites its sources; if there is no source I say so.', []),
  ]);
  readonly selected = signal<string | null>(null);
  readonly draft = signal('');

  /** Every source cited so far, in order of first appearance. */
  readonly cited = computed(() => {
    const codes = [...new Set(this.messages().flatMap((m) => m.sources))];
    const book = CHAT_SOURCES as Record<string, string[]>;
    return codes.map((code) => {
      const s = book[code] ?? [code, ''];
      return { code, title: s[0], detail: s[1] };
    });
  });

  private log = viewChild<ElementRef<HTMLElement>>('log');
  private panel = viewChild<ElementRef<HTMLElement>>('panel');
  private timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    afterRenderEffect(() => {
      this.messages();
      const el = this.log()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  ask(i: number, label?: string) {
    const [q, answer, sources] = QA[i];
    this.messages.update((m) => [...m, question(label || q)]);
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      this.messages.update((m) => [...m, reply(answer, sources)]);
    }, 500);
    this.timers.add(timer);
  }

  send() {
    const v = this.draft().trim();
    if (!v) return;
    this.draft.set('');
    const i = match(v);
    if (i < 0) {
      this.messages.update((m) => [
        ...m,
        question(v),
        reply('I couldn\'t find a verifiable source for that within your authorised cases, so I won\'t answer. Try a case ID (e.g. SEN-P2P-0870), an entity or a rule.', []),
      ]);
      return;
    }
    this.ask(i, v);
  }

  type(ev: Event) {
    this.draft.set((ev.target as HTMLInputElement).value);
  }

  /** Highlight a source and bring it into view in the sources panel. */
  pick(code: string) {
    this.selected.set(code);
    this.panel()?.nativeElement.querySelector(`[data-code="${code}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}
