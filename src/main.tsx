import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router';
import './tokens.css';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Decide from './pages/Decide';
import Prototype from './pages/Prototype';
import Style from './pages/Style';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/decide" element={<Decide />} />
        <Route path="/prototype" element={<Prototype />} />
        {import.meta.env.DEV && <Route path="/style" element={<Style />} />}
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
