# Case study · onde mexer

Índice curto para a revisão de direção de arte. O case study (`/`, `/explore`, `/decide`, `/fundamentos`) usa os mesmos componentes e tokens do produto (ver [DESIGN.md](DESIGN.md) §9). Nada aqui muda o produto.

## Peças compartilhadas · `src/pages/Site.tsx`

Mexa aqui para mudar ritmo, tipografia e molduras em todas as páginas de uma vez.

| Peça | O que controla |
|---|---|
| `SiteFrame` | Cabeçalho, largura (`max-w-6xl`), espaço entre seções (`gap-20`), rodapé "A seguir" |
| `PageIntro` / `Lead` | Título da página (h1) e de seção (h2/h3), com kicker e linha de apoio |
| `Shot` | Recorte real do produto: moldura, raio, sombra e os marcadores numerados (`pins`, em % da imagem) |
| `PinNotes` | As notas que os marcadores numeram |

## Páginas

Os textos ficam em constantes no topo de cada arquivo (ou inline, quando aparecem uma vez só).

| Página | Arquivo | Textos e dados |
|---|---|---|
| Visão geral | `src/pages/Home.tsx` | `HARTLEY` (os três cartões); tese e hero inline |
| Explorar | `src/pages/Explore.tsx` | `CONCEPTS` (unidade, princípio, contexto ideal, trade-off), `ROWS` |
| Decidir | `src/pages/Decide.tsx` | `WHY`, `COST`, `COLUMNS`, `BECAME` (o que cada conceito virou) |
| Decidir · matriz | `src/pages/perspectives.tsx` | `CONTEXTS` (adequação por contexto) e `FitCell` |
| Fundamentação | `src/pages/Fundamentos.tsx` | Um bloco por momento (`Moment` → `Claim`); `LADDER`, `RISKS`, `LIMITS` |

## Anatomia da Aurelia · `src/components/anatomy/`

| Arquivo | O que controla |
|---|---|
| `Anatomy.tsx` | Os seis momentos (`STEPS`, `DWELL`), rótulos (`Note`, `Pill`), cores (`C`, `FACES`, `WASH`), enquadramento (`TOP`, `GROW`, `PIVOT`), controles e legenda |
| `scene.ts` | Geometria: perspectivas, camadas do caso, anel, estações |
| `iso-kit.ts` | Câmera isométrica (vendorizado da skill Anatomy, MIT); não precisa mexer |

`/anatomia` é rota interna de desenvolvimento (fora da navegação).

## Imagens

- `public/case/` · recortes reais do produto, 2x, nomeados `<página ou momento>-<assunto>.webp` (`visao-geral-workspace`, `entender-*`, `intervir-*`, `continuar-*`). Para recapturar depois de mudar o produto, rode o script de recortes do harness (`aurelia-harness/docs/defesa-final/crops.cjs`) com o servidor de desenvolvimento aberto; os marcadores (`pins`) podem precisar de ajuste.
- `public/concepts/wireframe-*.svg` · os três conceitos em wireframe neutro, 960 × 720, editáveis à mão. Os originais estão em `aurelia-harness/docs/conceitos-originais/`.

## Verificação

`aurelia-harness/testes/regressao-produto-v7.cjs` (produto) e `regressao-defesa.cjs` (imagens, links, CTAs, Anatomia), contra `npm run build && npx vite preview`.
