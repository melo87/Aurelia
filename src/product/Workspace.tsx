// /aurelia — the product. Behaviour (session, send queue, guards, scene bridges) is unchanged from the
// functional baseline; only the presentation layer was rebuilt on shadcn/ui. See DESIGN.md.
import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { PATHS, PERSPECTIVES, SCENES, progressOf, sceneIsSafe, useSession, type Perspective, type SceneId } from '../session';
import { AppShell } from './shell';
import { CasesFrame } from './Cases';
import { Inbox } from './Inbox';
import { Timeline } from './Timeline';
import { Kanban } from './Kanban';
import { useCaseSheet } from './caseui';
import { caseById } from '../data/cases';

const TITLES: Record<Perspective, string> = {
  inbox: 'Casos · Inbox · Aurelia',
  timeline: 'Casos · Timeline · Aurelia',
  kanban: 'Casos · Kanban · Aurelia',
};

// The old addresses of a case (/aurelia/casos/:id, Hartley's /mensagem) open the same surface, expanded, over the view
// she prefers. A message already queued or sent is never reopened for sending: it opens on the case's follow-up.
function caseAddress(id: string, perspective: Perspective, tab?: string) {
  const q = new URLSearchParams({ caso: id, expandido: '1' });
  if (tab) q.set('aba', tab);
  return `${PERSPECTIVES[perspective].path}?${q}`;
}
export function CaseRoute() {
  const { id = '' } = useParams();
  const { s } = useSession();
  if (!caseById(id)) return <Navigate to="/aurelia" replace />;
  return <Navigate to={caseAddress(id, s.perspective)} replace />;
}
export function HartleyRoute({ message }: { message?: boolean }) {
  const { s } = useSession();
  const [params] = useSearchParams();
  if (params.get('cena')) return <Navigate to={`${PATHS.shift}?${params}`} replace />;
  const tab = message && s.send.status === 'draft' ? 'comunicacao' : s.send.status === 'draft' ? 'intervencao' : undefined;
  return <Navigate to={caseAddress('hartley', s.perspective, tab)} replace />;
}

export default function Workspace({ view }: { view: Perspective }) {
  const { update } = useSession();
  const { pathname, search, hash } = useLocation();
  const [params] = useSearchParams();
  const scene = params.get('cena') as SceneId | null;
  const { id, expanded } = useCaseSheet();

  // Where she is. A perspective is remembered as her way of looking at the shift; it never touches the work itself.
  useEffect(() => {
    if (scene) return;
    update({ lastPath: pathname + search + hash, perspective: view });
  }, [pathname, search, hash, scene, update, view]);
  useEffect(() => { document.title = id && expanded ? `${caseById(id)?.title} · Aurelia` : TITLES[view]; }, [view, id, expanded]);

  return (
    <AppShell view={view}>
      <div key="casos" className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-200 motion-reduce:animate-none">
        <CasesFrame view={view}>
          {view === 'inbox' && <Inbox />}
          {view === 'timeline' && <Timeline />}
          {view === 'kanban' && <Kanban />}
        </CasesFrame>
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
