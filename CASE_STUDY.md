# Case study · onde mexer

Índice curto para a revisão de direção de arte. O case study (`/`, `/explore`, `/decide`, `/fundamentos`) usa os mesmos componentes e tokens do produto (ver [DESIGN.md](DESIGN.md) §9). Nada aqui muda o produto.

## Peças compartilhadas · `src/pages/Site.tsx`

Mexa aqui para mudar ritmo, tipografia e molduras em todas as páginas de uma vez.

| Peça | O que controla |
|---|---|
| `SiteFrame` | Cabeçalho, largura (`max-w-6xl`), espaço entre seções (`gap-20`), rodapé "A seguir" |
| `PageIntro` / `Lead` | Título da página (h1) e de seção (h2/h3), com kicker e linha de apoio |
| `Shot` | Recorte real do produto: moldura, raio, sombra (sem marcadores) |

## Camada de explicação · `src/pages/case/`

| Arquivo | O que controla |
|---|---|
| `Annotated.tsx` | Recorte real com regiões destacadas e notas ao lado (`place="right"`) ou abaixo (`"below"`); `marks` em % da imagem. `Term` (legenda de termo técnico) |
| `Motion.tsx` | `RiskDemo` e `ApproachDemo` (passos e textos em `RISK_STEPS` e nas notas), `Note` (anotação em `--annotation`), autoplay uma vez, uma demonstração por vez |
| `CasesDemo.tsx` | Réplica estática da Inbox usada pelas demonstrações |
| `Autonomy.tsx` | `MECHANISMS` (cinco níveis de autonomia) e `FLOW` (Opção B, do rascunho à reserva) |

## Páginas

Os textos ficam em constantes no topo de cada arquivo (ou inline, quando aparecem uma vez só).

| Página | Arquivo | Textos e dados |
|---|---|---|
| Visão geral | `src/pages/Home.tsx` | `HARTLEY` (os três cartões); tese e hero inline |
| Explorar | `src/pages/Explore.tsx` | `CONCEPTS` (unidade, princípio, contexto ideal, trade-off), `ROWS` |
| Decidir | `src/pages/Decide.tsx` | Ordem: tese (título e frase) em cima, Anatomia na largura toda abaixo (10/12, como a Visão geral) → a decisão em três colunas (o que resolve, o que a concierge ganha, como o produto compensa o custo) → matriz. `CHOICE`, `COLUMNS` |
| Decidir · matriz | `src/pages/perspectives.tsx` | `CONTEXTS` (adequação por contexto) e `FitCell` |
| Fundamentação | `src/pages/Fundamentos.tsx` | `INDEX` (link curto e título completo de cada momento), um bloco por momento (`Moment` → `Claim`), `RISKS`, `LIMITS` |

## Anatomia da Aurelia · `src/components/anatomy/`

| Arquivo | O que controla |
|---|---|
| `Anatomy.tsx` | Os seis momentos (`STEPS`, `DWELL`), rótulos (`Note`, `Pill`), cores (`C`, `FACES`, `WASH`), enquadramento (`TOP`, `GROW`, `PIVOT`), controles e legenda |
| `scene.ts` | Geometria: perspectivas, camadas do caso, anel, estações |
| `iso-kit.ts` | Câmera isométrica (vendorizado da skill Anatomy, MIT); não precisa mexer |

`/anatomia` e `/laboratorio` são rotas internas (fora da navegação).

## Imagens

- `public/case/` · recortes reais do produto, 2x, nomeados `<página ou momento>-<assunto>.webp` (`visao-geral-workspace`, `entender-*`, `intervir-*`, `continuar-*`). Para recapturar depois de mudar o produto, rode o script de recortes do harness (`aurelia-harness/docs/handoff-visual/crops-v4.cjs [baseURL]`, que também gera `crops.json` com tamanhos e marcas) com o servidor aberto; as regiões de `Annotated` (`marks`) podem precisar de ajuste.
- `public/concepts/wireframe-*.svg` · os três conceitos em wireframe neutro, 960 × 720, editáveis à mão. Os originais estão em `aurelia-harness/docs/conceitos-originais/`.

## Verificação

`aurelia-harness/testes/regressao-produto-v7.cjs` (produto) e `regressao-defesa.cjs` (imagens, links, CTAs, Anatomia), contra `npm run build && npx vite preview`.
