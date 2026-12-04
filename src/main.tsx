import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router';
import './tokens.css';
import { SessionProvider } from './session';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Decide from './pages/Decide';
import Fundamentos from './pages/Fundamentos';
import Workspace, { LegacyPrototype } from './pages/Prototype';
import Style from './pages/Style';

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
          <Route path="/aurelia" element={<Workspace view="shift" />} />
          <Route path="/aurelia/casos/hartley" element={<Workspace view="case" />} />
          <Route path="/aurelia/casos/hartley/mensagem" element={<Workspace view="message" />} />
          <Route path="/aurelia/*" element={<Navigate to="/aurelia" replace />} />
          <Route path="/prototype" element={<LegacyPrototype />} />
          {import.meta.env.DEV && <Route path="/style" element={<Style />} />}
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  </StrictMode>,
);
