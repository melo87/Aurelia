# Aurelia prototype

Vite 8 + React 19 + TypeScript + React Router 7 + shadcn/ui (Radix, Lucide) + Tailwind CSS v4 + Motion. Deploys to Vercel (SPA rewrite in `vercel.json`).

    npm install
    npm run dev      # http://localhost:5173
    npm run build

Routes: case study `/` · `/explore` · `/decide` · `/fundamentos` — product `/aurelia` · `/aurelia/casos/hartley` · `/aurelia/casos/hartley/mensagem` (old `/prototype?step=` links redirect) · `/sistema` (folha de componentes interna).
Session state (note, edits, send queue) lives in `src/session.tsx` (sessionStorage); the URL only says where you are.
Working notes stay in the project workspace; the design system lives in `DESIGN.md`.
Design system: `DESIGN.md` (tokens em `src/index.css`, componentes em `src/components/ui`, folha viva em `/sistema`). O case study usa `src/tokens.css`.
