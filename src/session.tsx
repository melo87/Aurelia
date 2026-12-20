// One place for everything Sofia has done in this session. The URL only says where she is; this says what
// she did. Kept in sessionStorage so navigating or using the browser's Back never loses or repeats work. A reload
// starts the simulation over (Léo, 10/12): whoever evaluates can always replay the case from zero. Nothing here is a presentation state: it is the product's own memory of the shift.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NOW, buildDraft, hartleyConfirmation, type Lead, type Tone } from './data/scenario';
import type { Message } from './data/cases';

export const SEND_WINDOW_S = 4; // 11/12 (Léo): 10 s, depois 6, ainda longos para o ritmo da demonstração
// The Hartleys answer a few seconds after the message leaves (Léo, 11/12): whoever evaluates feels a live product.
export const REPLY_AFTER_MS = 4500; // 11/12 (Léo): +1,5 s, para a resposta não parecer instantânea
export const NOTE_TEXT = 'Domingo é o aniversário de 10 anos de casamento. O James comentou na estadia de 2024.';

// A Sofia edit. base = Aurelia's text when she edited it. fromMention = she edited a version that mentioned
// the anniversary (a structural fact the prototype knows, not a reading of her words). kept = she chose to
// keep her text after the approach changed.
export type Edit = { text: string; base: string; fromMention: boolean; kept?: boolean };
// body: the e-mail exactly as it left the review (Aurelia's text plus Sofia's edits), frozen when she presses Enviar.
// What was sent is never rebuilt from the current draft.
export type Send = { status: 'draft' } | { status: 'queued'; until: number; body?: string } | { status: 'sent'; body?: string };

export interface Session {
  note: boolean;          // anniversary used in this case
  noteText: string;       // the words Sofia used for it
  noteInput: string;      // what is typed in the field and not used yet
  profile: boolean;       // also saved to the guest profile
  tone: Tone;
  lead: Lead;
  leadChosen: boolean;    // Sofia chose how to present the two options: the suggestion is marked, never preselected
  edits: Record<string, Edit>;
  send: Send;
  owned: boolean;         // Sofia took the case back from Aurelia
  clock: number;          // furthest moment reached: 0 shift, 1 case, 2 message, 3 sent, 4 the Hartleys' answer. Time never runs back.
  lastPath: string;       // where she was, for "continue where I left off"
  perspective: Perspective; // the way she chose to look at the cases: same work, another organisation
  recent: string[];       // cases she opened, newest first: "continue where I left off"
  cases: Record<string, Progress>; // work on cases other than Hartley's boat (Nakamura, Okafor)
  // The Hartleys' answer, simulated (11/12): it arrives while Sofia works on another case. 'chose' = they chose the
  // Privativo and authorised it in writing; 'confirmed' = she confirmed and the Aurelia booked it.
  // Confirming (11/12, Léo): 'booked' = the Aurelia booked it and drafted the confirmation; 'queued' = she sent it and it
  // waits the same send window (confirmUntil); 'confirmed' = it left and the case is closed. Only she writes to the guest.
  hartleyReply?: 'chose' | 'booked' | 'queued' | 'confirmed';
  confirmUntil?: number;
  confirmEdits?: Record<string, Edit>; // her edits to the confirmation, by paragraph
  confirmBody?: string;   // the confirmation as it left (or is leaving)
  replyAt?: number;       // when the Hartleys' answer arrives: set only when the message leaves in this session
  unread: string[];       // cases that changed while she was elsewhere: marked until she opens them
  // Messages to a guest outside the case's own reply, by case (20/12, Léo): she says in a line what she wants to say,
  // the Aurelia drafts it, and it leaves through the footer with the same send window. Only the Aurelia writes.
  free?: Record<string, Message[]>;
  asks?: Record<string, Ask>;
  // Any other context she adds to the Hartley case (20/12, Léo): the Aurelia takes it into account; only the anniversary
  // changes the suggestion and the message in this demonstration.
  context?: string;
}

// A message she asked the Aurelia for (20/12, Léo). request: her words, in Portuguese; draft: the Aurelia's, in English.
export type Ask = { request: string; draft: string; to: string; channel: Message['channel']; status: 'draft' | 'queued'; until?: number };

// Work on a case outside the Hartley flow. step is the case's own state machine (see product/model.ts); a message
// in the send window is step 'queued' with the step it returns to on cancel (resume) and the one it reaches (next).
export interface Progress {
  step: string;
  option?: string;
  until?: number;
  resume?: string;
  next?: string;
  log: { at: string; who: string; text: string; result?: string; simulated?: boolean; msg?: boolean }[]; // newest first
}

// Three views of the same cases. Inbox is the default: by priority, risk, deadline and need of intervention.
export type Perspective = 'inbox' | 'timeline' | 'kanban';
export const PERSPECTIVES: Record<Perspective, { label: string; path: string }> = {
  inbox: { label: 'Inbox', path: '/aurelia' },
  timeline: { label: 'Timeline', path: '/aurelia/timeline' },
  kanban: { label: 'Kanban', path: '/aurelia/kanban' },
};

export const initialSession: Session = {
  note: false, noteText: '', noteInput: '', profile: false, tone: 'mention', lead: 'B', leadChosen: false,
  edits: {}, send: { status: 'draft' }, owned: false, clock: 0, lastPath: '/aurelia', perspective: 'inbox',
  recent: [], cases: {}, unread: [],
};

// The text of the Hartley e-mail as it stands: each paragraph, Sofia's edit when she made one, otherwise Aurelia's.
export function confirmationBody(edits: Record<string, Edit> = {}) {
  return hartleyConfirmation.paragraphs.map((p) => { const e = edits[p.id]; return e && e.text !== e.base ? e.text : p.parts.map((x) => x.text).join(''); }).join('\n\n');
}
export function hartleyBody(s: Pick<Session, 'note' | 'tone' | 'lead' | 'edits'>) {
  return buildDraft(s).map((p) => {
    const aurelia = p.parts.map((x) => x.text).join('');
    const e = s.edits[p.id];
    return e && e.text !== e.base ? e.text : aurelia;
  }).join('\n\n');
}

export const CLOCK = ['09:10', '09:18', '09:22', '09:24', '09:31', '09:33'];
// The one time reference of the simulation: the shift's date (scenario NOW) at the clock the session has reached.
// Relative deadlines, urgency, the Timeline's "now" and the header clock all read it; nothing reads the real time.
export const simNow = (clock: number) => `${NOW.slice(0, 10)}T${CLOCK[clock] ?? CLOCK[0]}`;
export const useNow = () => simNow(useSession().s.clock);

// Places in the product, as addresses.
export const PATHS = {
  shift: '/aurelia',
  timeline: '/aurelia/timeline',
  kanban: '/aurelia/kanban',
  case: '/aurelia/casos/hartley',
  message: '/aurelia/casos/hartley/mensagem',
} as const;

const KEY = 'aurelia:session:v1';
let booted = false; // only the page's first read can be a reload
function load(): Session {
  try {
    const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    const first = !booted; booted = true;
    if (first && nav?.type === 'reload') { sessionStorage.removeItem(KEY); return initialSession; }
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return initialSession;
    const s = { ...initialSession, ...JSON.parse(raw) } as Session;
    if (!(s.perspective in PERSPECTIVES)) s.perspective = 'inbox'; // the old Briefing view is now a synthesis
    if (!Array.isArray(s.unread)) s.unread = [];
    return s;
  } catch { return initialSession; }
}
function save(s: Session) {
  try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: works for this page only */ }
}

// Anything Sofia did that a reset would lose. Looking around (opening the case, the clock) is not work.
export function progressOf(s: Session): string[] {
  const out: string[] = [];
  if (s.hartleyReply === 'confirmed') out.push('o Privativo confirmado aos Hartley');
  else if (s.hartleyReply === 'booked' || s.hartleyReply === 'queued') out.push('o Privativo reservado');
  else if (s.hartleyReply) out.push('a resposta dos Hartley');
  if (s.send.status === 'sent') out.push('a mensagem enviada aos Hartley');
  if (s.send.status === 'queued') out.push('a mensagem aguardando envio');
  if (s.note) out.push(s.profile ? 'a nota do aniversário, salva no perfil' : 'a nota do aniversário');
  else if (s.noteInput.trim()) out.push('o texto digitado no campo de nota');
  const n = Object.values(s.edits).filter((e) => e.text !== e.base).length;
  if (n) out.push(n === 1 ? '1 parágrafo editado por você' : `${n} parágrafos editados por você`);
  if (s.tone !== 'mention' || s.lead !== 'B' || s.leadChosen) out.push('as escolhas de abordagem');
  if (s.owned) out.push('o caso assumido por você');
  for (const [id, p] of Object.entries(s.cases)) {
    if (p.step !== 'open' || p.option) out.push(`o que você fez no caso ${CASE_NAMES[id] ?? id}`);
  }
  return out;
}

const CASE_NAMES: Record<string, string> = { nakamura: 'Nakamura', okafor: 'Okafor' };

const same = (a: Session, b: Session) =>
  a.note === b.note && a.profile === b.profile && a.tone === b.tone && a.lead === b.lead && a.leadChosen === b.leadChosen &&
  a.send.status === b.send.status && a.hartleyReply === b.hartleyReply && a.owned === b.owned && a.noteInput.trim() === b.noteInput.trim() &&
  JSON.stringify(a.edits) === JSON.stringify(b.edits) && JSON.stringify(a.cases) === JSON.stringify(b.cases);

// Moments the case study can open directly. Each is a complete, coherent state plus where it opens.
export type SceneId = 'turno' | 'caso' | 'caso-nota' | 'mensagem' | 'enviado';
const used = { note: true, noteText: NOTE_TEXT };
export const SCENES: Record<SceneId, { label: string; path: string; state: Session }> = {
  turno: { label: 'o início do turno', path: PATHS.shift, state: initialSession },
  caso: { label: 'o caso dos Hartley, sem a nota', path: PATHS.case, state: { ...initialSession, clock: 1 } },
  'caso-nota': { label: 'o caso dos Hartley, com a nota do aniversário', path: PATHS.case, state: { ...initialSession, ...used, clock: 1 } },
  mensagem: { label: 'a mensagem, com a nota do aniversário', path: PATHS.message, state: { ...initialSession, ...used, leadChosen: true, clock: 2 } },
  enviado: { label: 'o caso depois do envio', path: PATHS.case, state: { ...initialSession, ...used, leadChosen: true, profile: true, send: { status: 'sent' }, clock: 3 } },
};
// A scene can open without asking when nothing would be lost, or when the session is already there.
export const sceneIsSafe = (s: Session, id: SceneId) => progressOf(s).length === 0 || same(s, SCENES[id].state);

interface Ctx {
  s: Session;
  update: (p: Partial<Session> | ((s: Session) => Partial<Session>)) => void;
  reset: (to?: Session) => void;
  send: () => boolean;     // false if it was not a draft: a message is never queued twice
  cancelSend: () => boolean;
  sendConfirm: () => boolean;  // the Hartleys' confirmation: false unless it is the draft
  cancelConfirm: () => boolean;
  confirmLeft: number | null;
  sendLeft: number | null; // seconds until the queued message leaves
  progress: (id: string, p: Partial<Progress> & { event?: { who: string; text: string; result?: string; simulated?: boolean; msg?: boolean } }) => void;
  queueCase: (id: string, next: string) => boolean;
  cancelCase: (id: string) => boolean;
  leftOf: (id: string) => number | null;
  queueAsk: (id: string) => boolean;
  cancelAsk: (id: string) => boolean;
  askLeft: (id: string) => number | null;
}
const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Session>(load);
  const ref = useRef(s);
  useEffect(() => { ref.current = s; save(s); }, [s]);

  // Another tab of the same session (rare) stays coherent.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setS(load()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // The send queue runs here, not on a page: it keeps counting wherever Sofia goes, and survives a reload.
  const [now, setNow] = useState(() => Date.now());
  const queuedUntil = s.send.status === 'queued' ? s.send.until : null;
  const caseQueue = Object.values(s.cases).filter((p) => p.step === 'queued' && p.until).length;
  const confirmUntil = s.hartleyReply === 'queued' && s.confirmUntil ? s.confirmUntil : null;
  const askQueue = Object.values(s.asks ?? {}).filter((a) => a.status === 'queued').length;
  useEffect(() => {
    if (queuedUntil === null && caseQueue === 0 && confirmUntil === null && askQueue === 0) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      setS((p) => {
        let n = p;
        if (n.send.status === 'queued' && t >= n.send.until) n = { ...n, send: { status: 'sent', body: n.send.body }, clock: 3, replyAt: t + REPLY_AFTER_MS };
        if (n.hartleyReply === 'queued' && n.confirmUntil && t >= n.confirmUntil) n = { ...n, hartleyReply: 'confirmed', confirmUntil: undefined, clock: 5 };
        for (const [id, c] of Object.entries(n.cases)) {
          if (c.step === 'queued' && c.until && t >= c.until) {
            n = { ...n, cases: { ...n.cases, [id]: { ...c, step: c.next ?? 'sent', until: undefined, resume: undefined, next: undefined,
              log: [{ at: `ter ${CLOCK[n.clock]}`, who: 'sofia', text: 'Mensagem enviada' }, ...c.log] } } };
          }
        }
        for (const [id, a] of Object.entries(n.asks ?? {})) {
          if (a.status === 'queued' && a.until && t >= a.until) {
            const m: Message = { at: `ter ${CLOCK[n.clock]}`, channel: a.channel, from: 'sofia', to: a.to, direction: 'out', lang: 'en', text: a.draft };
            const asks = { ...n.asks }; delete asks[id];
            n = { ...n, asks, free: { ...(n.free ?? {}), [id]: [...(n.free?.[id] ?? []), m] } };
          }
        }
        return n;
      });
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [queuedUntil, caseQueue, confirmUntil, askQueue]);

  const update = useCallback<Ctx['update']>((p) => setS((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) })), []);
  const reset = useCallback((to: Session = initialSession) => setS(to), []);
  const send = useCallback(() => {
    if (ref.current.send.status !== 'draft') return false;
    const next: Session = { ...ref.current, send: { status: 'queued', until: Date.now() + SEND_WINDOW_S * 1000, body: hartleyBody(ref.current) }, clock: 3 };
    ref.current = next; // a double click in the same frame sees the queued state
    setS(next);
    return true;
  }, []);
  const cancelSend = useCallback(() => {
    if (ref.current.send.status !== 'queued') return false;
    const next: Session = { ...ref.current, send: { status: 'draft' } };
    ref.current = next;
    setS(next);
    return true;
  }, []);

  const sendConfirm = useCallback(() => {
    if (ref.current.hartleyReply !== 'booked') return false;
    const next: Session = { ...ref.current, hartleyReply: 'queued', confirmUntil: Date.now() + SEND_WINDOW_S * 1000, confirmBody: confirmationBody(ref.current.confirmEdits) };
    ref.current = next;
    setS(next);
    return true;
  }, []);
  const cancelConfirm = useCallback(() => {
    if (ref.current.hartleyReply !== 'queued') return false;
    const next: Session = { ...ref.current, hartleyReply: 'booked', confirmUntil: undefined };
    ref.current = next;
    setS(next);
    return true;
  }, []);

  // Work on the other cases. Every change is one step of the case's own rules (product/model.ts), logged.
  const progress = useCallback<Ctx['progress']>((id, { event, ...p }) => setS((prev) => {
    const cur: Progress = prev.cases[id] ?? { step: 'open', log: [] };
    const log = event ? [{ at: `ter ${CLOCK[prev.clock]}`, ...event }, ...cur.log] : cur.log;
    const next = { ...prev, cases: { ...prev.cases, [id]: { ...cur, ...p, log } } };
    ref.current = next;
    return next;
  }), []);
  const queueCase = useCallback((id: string, next: string) => {
    const cur = ref.current.cases[id] ?? { step: 'open', log: [] };
    if (cur.step === 'queued') return false; // never queued twice
    const n: Session = { ...ref.current, cases: { ...ref.current.cases, [id]: { ...cur, step: 'queued', resume: cur.step, next, until: Date.now() + SEND_WINDOW_S * 1000 } } };
    ref.current = n;
    setS(n);
    return true;
  }, []);
  const cancelCase = useCallback((id: string) => {
    const cur = ref.current.cases[id];
    if (!cur || cur.step !== 'queued') return false;
    const n: Session = { ...ref.current, cases: { ...ref.current.cases, [id]: { ...cur, step: cur.resume ?? 'open', until: undefined, resume: undefined, next: undefined } } };
    ref.current = n;
    setS(n);
    return true;
  }, []);
  const leftOf = useCallback((id: string) => {
    const c = s.cases[id];
    return c?.step === 'queued' && c.until ? Math.max(1, Math.ceil((c.until - now) / 1000)) : null;
  }, [s.cases, now]);

  const queueAsk = useCallback((id: string) => {
    const a = ref.current.asks?.[id];
    if (!a || a.status !== 'draft') return false;
    const n: Session = { ...ref.current, asks: { ...ref.current.asks, [id]: { ...a, status: 'queued', until: Date.now() + SEND_WINDOW_S * 1000 } } };
    ref.current = n; setS(n); return true;
  }, []);
  const cancelAsk = useCallback((id: string) => {
    const a = ref.current.asks?.[id];
    if (!a || a.status !== 'queued') return false;
    const n: Session = { ...ref.current, asks: { ...ref.current.asks, [id]: { ...a, status: 'draft', until: undefined } } };
    ref.current = n; setS(n); return true;
  }, []);
  const askLeft = useCallback((id: string) => {
    const a = s.asks?.[id];
    return a?.status === 'queued' && a.until ? Math.max(1, Math.ceil((a.until - now) / 1000)) : null;
  }, [s.asks, now]);

  const sendLeft = queuedUntil === null ? null : Math.max(1, Math.ceil((queuedUntil - now) / 1000));
  const confirmLeft = confirmUntil === null ? null : Math.max(1, Math.ceil((confirmUntil - now) / 1000));
  const value = useMemo(() => ({ s, update, reset, send, cancelSend, sendConfirm, cancelConfirm, confirmLeft, sendLeft, progress, queueCase, cancelCase, leftOf, queueAsk, cancelAsk, askLeft }),
    [s, update, reset, send, cancelSend, sendConfirm, cancelConfirm, confirmLeft, sendLeft, progress, queueCase, cancelCase, leftOf, queueAsk, cancelAsk, askLeft]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error('useSession outside SessionProvider');
  return c;
}
