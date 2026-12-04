// One place for everything Sofia has done in this session. The URL only says where she is; this says what
// she did. Kept in sessionStorage so navigating, reloading or using the browser's Back never loses or
// repeats work. Nothing here is a presentation state: it is the product's own memory of the shift.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Lead, Tone } from './data/scenario';

export const SEND_WINDOW_S = 10;
export const NOTE_TEXT = 'Domingo é o aniversário de 10 anos de casamento. O James comentou na estadia de 2024.';

// A Sofia edit. base = Aurelia's text when she edited it. fromMention = she edited a version that mentioned
// the anniversary (a structural fact the prototype knows, not a reading of her words). kept = she chose to
// keep her text after the approach changed.
export type Edit = { text: string; base: string; fromMention: boolean; kept?: boolean };
export type Send = { status: 'draft' } | { status: 'queued'; until: number } | { status: 'sent' };

export interface Session {
  note: boolean;          // anniversary used in this case
  noteText: string;       // the words Sofia used for it
  noteInput: string;      // what is typed in the field and not used yet
  profile: boolean;       // also saved to the guest profile
  tone: Tone;
  lead: Lead;
  edits: Record<string, Edit>;
  send: Send;
  owned: boolean;         // Sofia took the case back from Aurelia
  clock: number;          // furthest moment reached: 0 shift, 1 case, 2 message, 3 sent. Time never runs back.
  lastPath: string;       // where she was, for "continue where I left off"
  perspective: Perspective; // the way she chose to look at the shift: same work, another entry point
}

// Three perspectives on the same shift. Inbox is the default: decisions and exceptions, ranked.
export type Perspective = 'inbox' | 'timeline' | 'briefing';
export const PERSPECTIVES: Record<Perspective, { label: string; path: string }> = {
  inbox: { label: 'Inbox', path: '/aurelia' },
  timeline: { label: 'Timeline', path: '/aurelia/timeline' },
  briefing: { label: 'Briefing', path: '/aurelia/briefing' },
};

export const initialSession: Session = {
  note: false, noteText: '', noteInput: '', profile: false, tone: 'mention', lead: 'B',
  edits: {}, send: { status: 'draft' }, owned: false, clock: 0, lastPath: '/aurelia', perspective: 'inbox',
};

export const CLOCK = ['09:10', '09:18', '09:22', '09:24'];

// Places in the product, as addresses.
export const PATHS = {
  shift: '/aurelia',
  timeline: '/aurelia/timeline',
  briefing: '/aurelia/briefing',
  case: '/aurelia/casos/hartley',
  message: '/aurelia/casos/hartley/mensagem',
} as const;

const KEY = 'aurelia:session:v1';
function load(): Session {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return initialSession;
    return { ...initialSession, ...JSON.parse(raw) };
  } catch { return initialSession; }
}
function save(s: Session) {
  try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: works for this page only */ }
}

// Anything Sofia did that a reset would lose. Looking around (opening the case, the clock) is not work.
export function progressOf(s: Session): string[] {
  const out: string[] = [];
  if (s.send.status === 'sent') out.push('a mensagem enviada aos Hartley');
  if (s.send.status === 'queued') out.push('a mensagem aguardando envio');
  if (s.note) out.push(s.profile ? 'a nota do aniversário, salva no perfil' : 'a nota do aniversário');
  else if (s.noteInput.trim()) out.push('o texto digitado no campo de nota');
  const n = Object.values(s.edits).filter((e) => e.text !== e.base).length;
  if (n) out.push(n === 1 ? '1 parágrafo editado por você' : `${n} parágrafos editados por você`);
  if (s.tone !== 'mention' || s.lead !== 'B') out.push('as escolhas de abordagem');
  if (s.owned) out.push('o caso assumido por você');
  return out;
}

const same = (a: Session, b: Session) =>
  a.note === b.note && a.profile === b.profile && a.tone === b.tone && a.lead === b.lead &&
  a.send.status === b.send.status && a.owned === b.owned && a.noteInput.trim() === b.noteInput.trim() &&
  JSON.stringify(a.edits) === JSON.stringify(b.edits);

// Moments the case study can open directly. Each is a complete, coherent state plus where it opens.
export type SceneId = 'turno' | 'caso' | 'caso-nota' | 'mensagem' | 'enviado';
const used = { note: true, noteText: NOTE_TEXT };
export const SCENES: Record<SceneId, { label: string; path: string; state: Session }> = {
  turno: { label: 'o início do turno', path: PATHS.shift, state: initialSession },
  caso: { label: 'o caso dos Hartley, sem a nota', path: PATHS.case, state: { ...initialSession, clock: 1 } },
  'caso-nota': { label: 'o caso dos Hartley, com a nota do aniversário', path: PATHS.case, state: { ...initialSession, ...used, clock: 1 } },
  mensagem: { label: 'a mensagem, com a nota do aniversário', path: PATHS.message, state: { ...initialSession, ...used, clock: 2 } },
  enviado: { label: 'o caso depois do envio', path: PATHS.case, state: { ...initialSession, ...used, profile: true, send: { status: 'sent' }, clock: 3 } },
};
// A scene can open without asking when nothing would be lost, or when the session is already there.
export const sceneIsSafe = (s: Session, id: SceneId) => progressOf(s).length === 0 || same(s, SCENES[id].state);

interface Ctx {
  s: Session;
  update: (p: Partial<Session> | ((s: Session) => Partial<Session>)) => void;
  reset: (to?: Session) => void;
  send: () => boolean;     // false if it was not a draft: a message is never queued twice
  cancelSend: () => boolean;
  sendLeft: number | null; // seconds until the queued message leaves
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
  useEffect(() => {
    if (queuedUntil === null) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= queuedUntil) setS((p) => (p.send.status === 'queued' ? { ...p, send: { status: 'sent' }, clock: 3 } : p));
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [queuedUntil]);

  const update = useCallback<Ctx['update']>((p) => setS((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) })), []);
  const reset = useCallback((to: Session = initialSession) => setS(to), []);
  const send = useCallback(() => {
    if (ref.current.send.status !== 'draft') return false;
    const next: Session = { ...ref.current, send: { status: 'queued', until: Date.now() + SEND_WINDOW_S * 1000 }, clock: 3 };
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

  const sendLeft = queuedUntil === null ? null : Math.max(1, Math.ceil((queuedUntil - now) / 1000));
  const value = useMemo(() => ({ s, update, reset, send, cancelSend, sendLeft }), [s, update, reset, send, cancelSend, sendLeft]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error('useSession outside SessionProvider');
  return c;
}
