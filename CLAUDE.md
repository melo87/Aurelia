# Aurelia · instruções para quem mexe no código

- Projeto inteiro (produto `/aurelia…` e case study): React 19 + Vite + **shadcn/ui** (Radix, estilo new-york, Lucide, Inter) + Tailwind v4. Uma fundação só.
  Toda regra de interface (tokens, componentes, variantes, composição, interação, conteúdo) está em **[DESIGN.md](DESIGN.md)**. Leia antes de mexer em qualquer tela.
- O workspace é organizado pelo caso: três visualizações (Inbox padrão, Timeline, Kanban) sobre um modelo único (`src/data/cases.ts` + `src/product/model.ts`). Nenhuma tem fluxo próprio: todas abrem os mesmos Detalhes do caso (`src/product/CaseDetails.tsx`). O antigo Briefing é a síntese da Aurelia, acessível de qualquer visualização. Kanban sem arrastar.
- Folha de componentes viva: rota `/sistema`. Se um componente ou token mudar, ela e o DESIGN.md mudam junto.
- Componentes novos: `npx shadcn@latest add <nome>` (usa `components.json`). Não criar componente próprio quando uma composição do shadcn resolve.
- Lógica de produto e estado: `src/session.tsx`, `src/data/scenario.ts`, `src/data/cases.ts` e `src/product/model.ts`. A camada visual não muda regra de negócio.
- Case study (`/`, `/explore`, `/decide`, `/fundamentos`): mesmos componentes e tokens do produto, separado dele por rota (ver DESIGN.md §9). Onde mexer em cada página e peça: [CASE_STUDY.md](CASE_STUDY.md).
- Idioma: produto em português; mensagens ao hóspede em inglês.
- `main` publica em produção. Trabalho novo vai por branch e PR.
