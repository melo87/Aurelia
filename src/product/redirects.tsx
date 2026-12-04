import { Navigate } from 'react-router';
import { PERSPECTIVES, useSession } from '../session';

// The Briefing was a view; it is now the synthesis, available over any view. Old links open it there.
export function BriefingRedirect() {
  const { s } = useSession();
  return <Navigate to={`${PERSPECTIVES[s.perspective].path}?sintese=1`} replace />;
}
