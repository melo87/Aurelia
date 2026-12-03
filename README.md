# Aurelia prototype

Vite 8 + React 19 + TypeScript + React Router 7 + Radix Primitives + Motion. Deploys to Vercel (SPA rewrite in `vercel.json`).

    npm install
    npm run dev      # http://localhost:5173
    npm run build

Routes: `/` cover · `/explore` · `/decide` · `/prototype?step=discover|case|draft|plan` · `/style` (internal, hide before sending).
App code only. Design docs and working notes stay in the project workspace, not in this repo.
Tokens: `src/tokens.css` (Visual Direction V3.2, Inter + Source Serif 4 Light).
