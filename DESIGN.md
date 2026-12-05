# Aurelia · sistema de interface

Fonte única de verdade da camada de apresentação do produto (`/aurelia…`). Descreve o que está implementado; se o código mudar, este arquivo muda junto. Folha de componentes viva: `/sistema`.

## 1. Fundação

| Decisão | Valor |
|---|---|
| Sistema | shadcn/ui, sem mistura com outra biblioteca nem com componentes próprios das versões anteriores |
| Base de comportamento | Radix (`radix-ui`), já usada pelo projeto |
| Estilo | clássico "new-york" (equivale ao preset Vega do shadcn/create) |
| Ícones | Lucide (`lucide-react`), traço padrão, 16 px; 14 px dentro de badges e linhas densas |
| Tipografia | Inter Variable em todo o produto |
| CSS | Tailwind CSS v4 + `tw-animate-css`, tokens em variáveis CSS (`src/index.css`) |
| Componentes | `src/components/ui/*` (código do shadcn, alterado só onde a seção 4 diz) |
| Configuração | `components.json` (aliases `@/components`, `@/lib/utils`, `@/hooks`) |

Origem dos componentes: registro oficial `shadcn-ui/ui`, `apps/v4/registry/new-york-v4`, baixado em 04/12/2026. O ambiente da reconstrução não alcançava `ui.shadcn.com`; numa máquina comum, `npx shadcn@latest add <componente>` usa o mesmo `components.json` e gera o mesmo código.

Em uso: alert, alert-dialog, avatar, badge, breadcrumb, button, card, field (+ label), kbd, popover, progress, radio-group, separator, sidebar (+ sheet, skeleton, input, tooltip), spinner, table, tabs, textarea, tooltip. Nada mais fica instalado: componente novo entra quando houver um problema que ele resolve.

## 2. Tokens (`src/index.css`)

Nomes do shadcn, valores da Aurelia. Neutros quentes, nunca cinza puro.

| Token | Valor | Uso |
|---|---|---|
| `--background` / `--card` / `--popover` | `#ffffff` | superfície de trabalho |
| `--foreground` | `#1d2420` | texto principal (15,6:1) |
| `--muted-foreground` | `#5a605b` | texto secundário (6,4:1 no branco) |
| `--muted` / `--secondary` / `--accent` | `#f4f4ef` / `#efefe9` / `#efefe9` | superfícies neutras, hover, linha selecionada |
| `--border` | `#e3e3dc` | divisores e contornos de cartão (decorativo) |
| `--input` | `#8f958e` | contorno de controle de formulário (3:1) |
| `--primary` / `--ring` | `#123f34` (forest) | ação principal, seleção, anel de foco |
| `--primary-foreground` | `#f7f7f2` (ivory) | texto sobre forest |
| `--sidebar` | `#f5f5f0` | moldura marfim ao redor da superfície branca |
| `--radius` | `0.5rem` | raio base; sm/md/lg/xl derivados como no shadcn |

### Semântica cromática (extensões da Aurelia)

Mesmo padrão de nome do shadcn (`--x`, `--x-foreground`, `--x-muted`). Um sentido por cor, igual em todas as superfícies. A cor nunca é o único sinal: sempre ícone e palavra.

| Token | Valor | Sentido | Onde aparece |
|---|---|---|---|
| `--destructive` | `#b0362a` | segurança do hóspede, ação destrutiva | badge Segurança, "Recomeçar do início" |
| `--warning` / `-muted` | `#985139` / `#f8ede7` (cobre) | precisa de você: condição quebrada, prazo < 3 h, divergência, autorização por escrito | badge "Precisa de você", X na comparação, alertas de nota e de surpresa, retorno "Decidir" |
| `--success` / `-muted` | `#1f6b52` / `#e7f0ea` | feito ou confirmado | serviços confirmados, "Enviada", condição atendida |
| `--ai` / `-muted` | `#123f34` / `#eaf0eb` (sálvia) | voz e trabalho da Aurelia | sugestão, "Com a Aurelia", trecho que veio da nota |

## 3. Tipografia e espaço

| Papel | Classe | Exemplo |
|---|---|---|
| Título de página | `text-2xl font-semibold tracking-tight` | Turno da manhã, Barco ao pôr do sol no domingo |
| Título de cartão | `CardTitle` (16/600) | Alternativas, Sugestão da Aurelia |
| Título de seção | `text-sm font-semibold` | Como apresentar |
| Corpo e tabela | `text-sm` (14) | células, descrições |
| Meta e cabeçalho de painel | `text-xs` (12), `text-muted-foreground` | prazos relativos, "Perfil" |
| Números | `.tabular` | €1.400, 18:00 |
| Mensagem ao hóspede | 15 px, `leading-relaxed`, `lang="en"` | corpo do e-mail |

Mínimo de 12 px para texto (exceção: iniciais dentro de avatares, decorativas). Caixa normal em rótulos, sem caixa alta espaçada. A serifa (Source Serif 4) ficou só na marca (`font-serif`, wordmark e monograma) e no case study.

Espaço em múltiplos de 4. Página: `px-8`, blocos `gap-5`/`gap-6`; cartões `px-5 py-4`; painel lateral `px-5 py-4` por seção; tabela com primeira coluna em `pl-4`/`pl-5` alinhada ao título do cartão.

## 4. Componentes: variantes e o que foi estendido

Só três arquivos do shadcn foram tocados, todos acrescentando variantes com tokens da seção 2, sem mudar as existentes:

- `badge.tsx`: `warning`, `success`, `ai`.
- `alert.tsx`: `warning`, `success`.
- `index.css`: tokens semânticos.

Regras de uso:

| Componente | Regra |
|---|---|
| Button | Uma ação primária por região (Revisar mensagem, Enviar, Usar neste caso quando há texto). `outline` para secundárias, `ghost` para baixo peso dentro de cartões (Remover, Descartar), `link` para Desfazer e Ir para o aviso. Enviar retido por pendência continua clicável: leva ao aviso e diz "Nada foi enviado". |
| Badge | Informação, nunca ação. Estado = ícone + palavra. `outline` para natureza e estado neutro; semânticas da tabela acima. |
| Alert | Diz o que aconteceu, a consequência e a saída, com as ações dentro. Nunca some por tempo. Variante pela semântica, não pela ênfase. |
| Table | Tabela é tabela: a linha nunca é link. O único controle da linha (título do caso, nome da frente) cobre a linha com `after:absolute after:inset-0` e recebe o anel de foco. Grupos (Hoje, Esta semana) são linhas de grupo. |
| Card | Agrupa uma pergunta e sua resposta (Alternativas, Abordagem, Quando volta para você). Cartão com tabela usa `py-0 gap-0` e cabeçalho com borda. |
| RadioGroup + Field | Escolha com consequência = cartão de rádio (`FieldLabel` > `Field` > `RadioGroupItem` + `FieldContent`): título, valor e efeito visíveis antes de escolher. |
| Tabs | Vistas de uma mesma lista (Turno). Vista na URL (`?vista=`). |
| Popover | Fonte de uma afirmação (Pedido original) e o selo Demonstração. Fecha com Esc. |
| AlertDialog | Só para perda de trabalho (Recomeçar, ponte do case study). Ação segura com foco inicial. |
| Sidebar | `variant="inset"`, `collapsible="icon"`. Só navega: Turno (contagem de hoje) e Recentes (o caso aberto, com estado). Nunca repete a fila. |
| Breadcrumb | Sempre o caminho completo; o último item é a página atual. |
| Progress | Janela de cancelamento do envio (10 s), em cobre. |
| Avatar | Três autores, sempre distintos: Aurelia (disco forest com faísca), Sofia (disco tinta, SM), hóspede (disco neutro com iniciais). |

## 5. Composição

Antes de compor uma tela: objetivo, informação necessária, decisão, ação, consequência, feedback. A ordem de leitura segue essa sequência.

- **Causalidade.** O que modifica um resultado vem antes dele na leitura (acima ou à esquerda).
- **Proximidade.** A ação fica junto do conteúdo que ela afeta; o feedback aparece onde a ação aconteceu.
- **Hierarquia.** Peso visual = peso operacional. Segurança > prazo curto > o resto.
- **Região comum.** Cartão, tabela e painel lateral delimitam o que pertence junto.
- **Reconhecimento.** Regras, limites e prazos que pesam na decisão ficam à vista na tela da decisão.

| Superfície | Ordem na tela |
|---|---|
| Turno | resumo do turno (decisões, próximo prazo) → abas Precisa de você / Com a Aurelia / Concluídas → tabela agrupada Hoje / Esta semana (segurança primeiro, depois prazo). Depois do envio, alerta "Hartley saiu da sua fila" com caminho para o acompanhamento. |
| Caso | cabeçalho (hóspede, título, estado, prazos) → alerta do conflito com a fonte → Alternativas contra as condições do pedido (inclui o que cada uma exige para reservar) → Como apresentar: O que você sabe (causa, à esquerda) → Sugestão da Aurelia (efeito, à direita) → barra de ação fixa com Revisar mensagem. Painel lateral: Perfil, Limites da Aurelia, Serviços, Estadia, Atividade. |
| Mensagem | Abordagem à esquerda (Começar por; Aniversário, quando há nota; nota interna da surpresa junto da escolha que a cria) → rascunho à direita, editável no lugar → divergências resolvidas no parágrafo → barra de envio no rodapé do próprio e-mail, descrevendo o conteúdo que sai (autoria e pendências), não a intenção. |
| Acompanhamento | cabeçalho com dono (Com a Aurelia / Com você) e Assumir/Devolver → estado do envio (fila com progresso e Cancelar, ou Enviada) → Quando volta para você (as 4 condições, tabela: condição, quando, o que você faz, o que a Aurelia terá feito) → Em andamento (frente, aguarda, estado, próximo passo; detalhe "se → então" sob demanda). Mesmo painel lateral do caso. |

## 6. Interação

- Estados nativos do shadcn em todos os controles: hover, `focus-visible` (anel forest de 3 px), selecionado (`data-state=checked/active`), desabilitado, inválido (`aria-invalid`).
- Prevenção: nota digitada e não usada é avisada no caso, na mensagem e bloqueia o envio; edição feita na versão com aniversário bloqueia o envio quando a surpresa é escolhida, até usar o texto da Aurelia ou manter a edição; edição anterior a uma mudança de abordagem é avisada no parágrafo.
- Recuperação: remover a nota tem Desfazer no lugar e não muda a abordagem escolhida; salvar no perfil tem Desfazer; envio tem 10 s para cancelar e volta à mensagem com tudo como estava.
- Continuidade: estado em `sessionStorage` (`src/session.tsx`), endereço só diz onde se está; Voltar do navegador nunca reabre o envio; a lateral leva de volta ao caso no estado em que ficou.
- Movimento: entrada de página com fade de 200 ms; reordenação dos parágrafos com `motion` (posição, 300 ms); tudo respeita `prefers-reduced-motion`. Sem toasts.

## 7. Conteúdo

Português no produto; mensagens ao hóspede em inglês. Frases curtas, sem defender a interface dentro dela. Antes de acrescentar texto, tentar componente, agrupamento, estado ou ícone com rótulo. Regras de autorização ditas com precisão: A exige confirmação do hóspede; B exige autorização por escrito; sem verba do hotel.

## 8. O que não fazer

- Criar componente quando uma composição do shadcn resolve.
- Mudar variantes existentes do shadcn; estender só com tokens.
- Usar cobre ou vermelho como decoração.
- Repetir na lateral o que a área principal já mostra.
- Pôr o resultado antes da intenção que o produz.

## 9. Case study

As páginas `/`, `/explore`, `/decide` e `/fundamentos` mantêm o visual editorial (CSS Modules + `src/tokens.css`). `tokens.css` entra na camada `legacy`, entre o reset do Tailwind e os utilitários, para nunca sobrepor um componente do produto; `Site.module.css` devolve sublinhado de link e marcadores de lista que o reset remove.
