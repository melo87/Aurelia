import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router';
import './index.css';
import { SessionProvider } from './session';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Decide from './pages/Decide';
import Fundamentos from './pages/Fundamentos';
import Workspace, { CaseRoute, HartleyRoute, LegacyPrototype } from './product/Workspace';
import { BriefingRedirect } from './product/redirects';
import Sistema from './pages/Sistema';
import Anatomia from './pages/Anatomia';
import Laboratorio from './pages/Laboratorio';
import { keepFresh } from './freshness';

keepFresh();

// Two environments. The case study (/, /explore, /decide, /fundamentos) explains and defends the work.
// The product (/aurelia…) only works. They meet through "Abrir a Aurelia" and the moment links in Fundamentação.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/decide" element={<Decide />} />
          <Route path="/fundamentos" element={<Fundamentos />} />
          <Route path="/aurelia" element={<Workspace view="inbox" />} />
          <Route path="/aurelia/timeline" element={<Workspace view="timeline" />} />
          <Route path="/aurelia/kanban" element={<Workspace view="kanban" />} />
          <Route path="/aurelia/briefing" element={<BriefingRedirect />} />
          <Route path="/aurelia/casos/hartley" element={<HartleyRoute />} />
          <Route path="/aurelia/casos/hartley/mensagem" element={<HartleyRoute message />} />
          <Route path="/aurelia/casos/:id" element={<CaseRoute />} />
          <Route path="/aurelia/*" element={<Navigate to="/aurelia" replace />} />
          <Route path="/prototype" element={<LegacyPrototype />} />
          <Route path="/sistema" element={<Sistema />} />
          <Route path="/anatomia" element={<Anatomia />} />
          {/* Laboratório de padrões para a revisão: fora da navegação, tokens escopados, não muda nada. */}
          <Route path="/laboratorio" element={<Laboratorio />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
    {/* Vercel Web Analytics: visitantes e page views (inclui navegação do SPA). Sem cookies, nada visual. */}
    <Analytics />
  </StrictMode>,
);
