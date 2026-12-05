// /aurelia — the product. Behaviour (session, send queue, guards, scene bridges) is unchanged from the
// functional baseline; only the presentation layer was rebuilt on shadcn/ui. See DESIGN.md.
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { PATHS, SCENES, progressOf, sceneIsSafe, useSession, type SceneId } from '../session';
import { AppShell, type View } from './shell';
import { Shift } from './Shift';
import { CaseView } from './Case';
import { MessageView } from './Message';
import { FollowUpView } from './FollowUp';
import { hartley, isAnniversaryNote } from './shared';

const TITLES: Record<View, string> = {
  shift: 'Turno da manhã · Aurelia',
  case: `Hartley · ${hartley.title} · Aurelia`,
  message: 'Mensagem para os Hartley · Aurelia',
};

export default function Workspace({ view }: { view: View }) {
  const { s: sess, update, send: queueSend, cancelSend } = useSession();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [params] = useSearchParams();
  const scene = params.get('cena') as SceneId | null;
  const [unrecognized, setUnrecognized] = useState(false);
  const status = sess.send.status;
  const pendingNote = !sess.note && sess.noteInput.trim() ? sess.noteInput.trim() : '';

  // Where she is, and how far the morning has gone: the clock only moves forward.
  const reached = view === 'shift' ? 0 : view === 'case' ? 1 : 2;
  useEffect(() => {
    if (scene) return;
    update((p) => ({ lastPath: pathname + hash, clock: Math.max(p.clock, reached) }));
  }, [pathname, hash, reached, scene, update]);
  useEffect(() => { document.title = TITLES[view]; }, [view]);
  useEffect(() => { document.getElementById('work')?.scrollTo(0, 0); }, [view]);

  // A message already in the send queue, or already sent, is never open for sending again.
  if (view === 'message' && status !== 'draft' && !scene) return <Navigate to={PATHS.case} replace />;

  const submitNote = () => {
    const t = sess.noteInput.trim();
    if (!t) return;
    if (!isAnniversaryNote(t)) { setUnrecognized(true); return; }
    update({ noteText: t, noteInput: '', note: true });
    setUnrecognized(false);
  };
  const discardNote = () => { update({ noteInput: '' }); setUnrecognized(false); };
  const onSend = () => { if (queueSend()) navigate(PATHS.case, { replace: true }); };
  const onCancel = () => { if (cancelSend()) navigate(PATHS.message); };
  // From the message, "Usar a nota" applies it right there; only a note the demo can't read sends her back to the case.
  const useNoteFromDraft = () => {
    if (isAnniversaryNote(sess.noteInput.trim())) { submitNote(); return; }
    navigate(PATHS.case); setTimeout(() => document.getElementById('pending-note')?.focus(), 400);
  };

  const showPlan = view === 'case' && status !== 'draft';
  return (
    <AppShell view={view}>
      <div key={showPlan ? 'plan' : view} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-200 motion-reduce:animate-none">
        {view === 'shift' && <Shift />}
        {view === 'case' && !showPlan && <CaseView unrecognized={unrecognized} onSubmitNote={submitNote} onDiscardNote={discardNote}
          setText={(v) => { update({ noteInput: v }); setUnrecognized(false); }} />}
        {showPlan && <FollowUpView onCancel={onCancel} />}
        {view === 'message' && <MessageView onSend={onSend} pendingNote={pendingNote} onUseNote={useNoteFromDraft} onDiscardNote={discardNote} />}
      </div>
      {scene && <SceneGate id={scene} />}
    </AppShell>
  );
}

// A bridge from the case study into a specific moment. It never replaces work in progress without asking.
function SceneGate({ id }: { id: SceneId }) {
  const { s: sess, reset } = useSession();
  const navigate = useNavigate();
  const target = SCENES[id];
  const safe = target ? sceneIsSafe(sess, id) : true;
  useEffect(() => {
    if (!target) { navigate(PATHS.shift, { replace: true }); return; }
    if (safe) { reset({ ...target.state, lastPath: target.path }); navigate(target.path, { replace: true }); }
  // Only on arrival: the decision is taken once, against the session as it was.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!target || safe) return null;
  const lost = progressOf(sess);
  const keep = () => navigate(sess.lastPath || PATHS.shift, { replace: true });
  const open = () => { reset({ ...target.state, lastPath: target.path }); navigate(target.path, { replace: true }); };
  return (
    <AlertDialog open>
      <AlertDialogContent onEscapeKeyDown={keep}>
        <AlertDialogHeader>
          <AlertDialogTitle>Há uma demonstração em andamento</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>
              <p>Você pediu para abrir {target.label}. Isso substitui o que foi feito nesta aba:</p>
              <ul className="mt-2 list-disc pl-5">{lost.map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={open}>Descartar e abrir este momento</AlertDialogCancel>
          <AlertDialogAction onClick={keep} autoFocus>Continuar de onde parei</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Old /prototype?step=… links keep working: places map to places; states go through the same gate.
export function LegacyPrototype() {
  const [params] = useSearchParams();
  const step = params.get('step');
  const note = params.get('note') === '1';
  let to: string = PATHS.shift;
  if (step === 'plan') to = `${PATHS.shift}?cena=enviado`;
  else if (step === 'draft') to = note ? `${PATHS.shift}?cena=mensagem` : PATHS.message;
  else if (step === 'case') to = note ? `${PATHS.shift}?cena=caso-nota` : PATHS.case;
  return <Navigate to={to} replace />;
}
