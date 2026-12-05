# Aurelia · sistema de interface

Fonte única de verdade da camada de apresentação de todo o projeto: o produto (`/aurelia…`) e o case study (`/`, `/explore`, `/decide`, `/fundamentos`). Descreve o que está implementado; se o código mudar, este arquivo muda junto. Folha de componentes viva: `/sistema`.

## 1. Fundação

| Decisão | Valor |
|---|---|
| Sistema | shadcn/ui, sem mistura com outra biblioteca nem com componentes próprios das versões anteriores |
| Base de comportamento | Radix (`radix-ui`), já usada pelo projeto |
| Estilo | clássico "new-york" (equivale ao preset Vega do shadcn/create) |
| Ícones | Lucide (`lucide-react`), traço padrão, 16 px; 14 px dentro de badges e linhas densas |
| Tipografia | Inter Variable em todo o projeto. Sem serifa |
| CSS | Tailwind CSS v4 + `tw-animate-css`, tokens em variáveis CSS (`src/index.css`) |
| Componentes | `src/components/ui/*` (código do shadcn, alterado só onde a seção 4 diz) |
| Configuração | `components.json` (aliases `@/components`, `@/lib/utils`, `@/hooks`) |

Origem dos componentes: registro oficial `shadcn-ui/ui`, `apps/v4/registry/new-york-v4`, baixado em 04/12/2026. O ambiente da reconstrução não alcançava `ui.shadcn.com`; numa máquina comum, `npx shadcn@latest add <componente>` usa o mesmo `components.json` e gera o mesmo código.

Em uso: accordion, alert, alert-dialog, avatar, badge, breadcrumb, button, card, field (+ label), kbd, popover, progress, radio-group, separator, sidebar (+ sheet, skeleton, input, tooltip), spinner, table, tabs, textarea, toggle, toggle-group, tooltip. Nada mais fica instalado: componente novo entra quando houver um problema que ele resolve.

## 2. Tokens (`src/index.css`)

Nomes do shadcn, valores da Aurelia. Três grupos que não se misturam: **marca**, **neutros** e **estado**. O verde-floresta é marca e ação principal, nunca sinônimo de sucesso.

### Marca

| Token | Valor | Uso |
|---|---|---|
| `--primary` / `--ring` | `#123f34` (forest) | marca, ação principal (CTA), item selecionado na troca de visualização, anel de foco |
| `--primary-foreground` | `#f7f7f2` (marfim) | texto sobre forest |
| `--sidebar` | `#f5f5f0` | moldura marfim ao redor da superfície branca |

### Neutros

| Token | Valor | Uso |
|---|---|---|
| `--background` / `--card` / `--popover` | `#ffffff` | superfície de trabalho |
| `--foreground` | `#1d2420` | texto principal (15,6:1) |
| `--muted-foreground` | `#5a605b` | texto secundário (6,4:1 no branco) |
| `--muted` / `--secondary` / `--accent` | `#f4f4ef` / `#efefe9` / `#efefe9` | superfícies neutras, estado sem urgência, hover, linha selecionada |
| `--border` | `#e3e3dc` | divisores e contornos de cartão (decorativo) |
| `--input` | `#8f958e` | contorno de controle de formulário (3:1) |
| `--radius` | `0.5rem` | raio base; sm/md/lg/xl derivados como no shadcn |

### Estado

Mesmo padrão de nome do shadcn (`--x`, `--x-muted`). Um sentido por cor, igual em todas as superfícies e perspectivas. A cor nunca é o único sinal: sempre ícone e palavra. Sem semáforo decorativo: a maior parte da interface é neutra.

| Token | Valor | Sentido | Onde aparece |
|---|---|---|---|
| `--success` / `-muted` | `#167a4b` / `#e6f4ec` | feito ou confirmado. Verde próprio, mais claro e saturado que a marca | serviços confirmados, condição atendida, "Enviada" |
| `--warning` / `-muted` | `#9a5b00` / `#fdf3e0` (âmbar) | atenção: condição quebrada, prazo < 3 h, divergência, autorização por escrito | "Precisa de você", X na comparação, pendências da mensagem, retorno "Decidir" |
| `--destructive` / `-muted` | `#b42318` / `#fdeceb` | risco: segurança do hóspede, erro, ação destrutiva | badge Segurança, "Recomeçar do início" |
| `--ai` / `-muted` | `#5b47b8` / `#f1eefb` (íris) | atuação da Aurelia. Sempre com a faísca (Sparkles) e o nome, nunca só a cor | avatar, sugestão, síntese, "Em andamento com a Aurelia", trecho que veio da nota. |
| neutro | `--muted`, `outline` | informação e estado sem urgência | Aguardando fornecedor, natureza do caso |

Contraste medido (WCAG 2.1, texto normal pede 4,5:1). Texto sobre branco: tinta 15,8 · muted-foreground 6,4 · destructive 6,6 · warning 5,4 · success 5,4 · ai 6,9. Badge sobre o próprio fundo suave: destructive 5,8 · warning 4,9 · success 4,7 · ai 6,0. Marfim sobre forest 10,9. Contorno de controle (`--input`) 3,1 contra branco. `--border` (1,3) é só decorativo: nunca é o único limite de um controle. O success foi escurecido de `#17804f` para `#167a4b` nesta revisão porque ficava em 4,4:1 no badge.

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

| Título do case study | `text-4xl font-semibold tracking-tight` | A Aurelia opera. A concierge julga. |
| Abertura do case study | `text-lg text-muted-foreground` | parágrafo de abertura |
| Título de seção do case study | `text-2xl font-semibold tracking-tight` | Um produto, três perspectivas |

Mínimo de 12 px para texto (exceção: iniciais dentro de avatares, decorativas). Caixa normal em rótulos, sem caixa alta espaçada. Sem serifa em lugar nenhum: a marca é o monograma "A" em forest + "Aurelia" em Inter 600.

Espaço em múltiplos de 4. Produto: `px-8`, blocos `gap-5`/`gap-6`; case study: coluna `max-w-6xl`, seções `gap-16`; cartões `px-5 py-4`; painel lateral `px-5 py-4` por seção; tabela com primeira coluna em `pl-4`/`pl-5` alinhada ao título do cartão.

## 4. Componentes: variantes e o que foi estendido

Só três arquivos do shadcn foram tocados, todos acrescentando variantes com tokens da seção 2, sem mudar as existentes:

- `badge.tsx`: `warning`, `success`, `ai`.
- `alert.tsx`: `warning`, `success`, `ai`.
- `index.css`: tokens semânticos.

Adicionados do registro do shadcn (new-york), sem alteração: `dialog.tsx` e `command.tsx` (cmdk).

Regras de uso:

| Componente | Regra |
|---|---|
| Button | Uma ação primária por região (Revisar mensagem, Enviar, Usar neste caso quando há texto, Abrir caso). `outline` para secundárias, `ghost` para baixo peso dentro de cartões (Remover, Descartar), `link` para Desfazer. Com pendência, Enviar fica `disabled` (aparência nativa do shadcn) e um botão `outline` âmbar ao lado, "Ir para a pendência", leva ao primeiro item aberto. Nenhum botão parece ativo sem enviar. |
| Badge | Informação, nunca ação. Estado = ícone + palavra. `outline` para natureza e estado neutro; semânticas da tabela acima. |
| Alert | Diz o que aconteceu, a consequência e a saída, com as ações dentro. Nunca some por tempo. Variante pela semântica, não pela ênfase. |
| Table | Tabela é tabela: a linha nunca é link. O único controle da linha (título do caso, nome da frente) cobre a linha com `after:absolute after:inset-0` e recebe o anel de foco. Grupos (Hoje, Esta semana) são linhas de grupo. |
| Card | Agrupa uma pergunta e sua resposta (Alternativas, Abordagem, Quando volta para você). Cartão com tabela usa `py-0 gap-0` e cabeçalho com borda. |
| RadioGroup + Field | Escolha com consequência = cartão de rádio (`FieldLabel` > `Field` > `RadioGroupItem` + `FieldContent`): título, valor e efeito visíveis antes de escolher. |
| Tabs | Abas dos Detalhes do caso (Contexto, Atividades, Intervenção, Comunicação), variante `line`. Aba na URL (`?aba=`); a aba padrão muda com o caso (Intervenção quando há o que fazer, Contexto num concluído). |
| ToggleGroup | Troca de visualização (Inbox, Timeline, Kanban) ao lado do título Casos, à esquerda, onde o painel nunca a cobre: `outline`, `sm`, item ativo em forest; leva junto o caso e a aba abertos. Filtro de estadias da Timeline (`?estadias=`), ativo em `accent`. |
| Accordion | O que é estável e consultável fica recolhido ("A Aurelia nunca, neste caso"); o que decide fica aberto. |
| Popover | Síntese da Aurelia (ao lado do seletor, em qualquer visualização), fonte de uma afirmação (Pedido original), O que não muda, e o selo Demonstração. Fecha com Esc. |
| Sheet | Detalhes do caso: lado direito, 560 px, **não modal** (`modal={false}`, clique fora não fecha): a visualização continua à vista e utilizável, outra linha troca o caso no mesmo painel. Fecha com X ou Esc (de qualquer foco, se não houver camada acima). Caso na URL (`?caso=`). |
| Command + Dialog | Busca (⌘K / Ctrl K, botão no cabeçalho): `Dialog` + `Command` com `shouldFilter={false}`, porque a ordem vem de `searchCases` (nome, quarto, título, natureza, serviço, termos de contexto, sinônimos simples). Cada resultado diz por que apareceu. Abre os mesmos Detalhes. Nunca chamada de semântica. |
| AlertDialog | Só para perda de trabalho (Recomeçar, ponte do case study). Ação segura com foco inicial. |
| Sidebar | `variant="inset"`, `collapsible="icon"`. Só navega: Casos (contagem de hoje; abre a última visualização escolhida) e Recentes (os últimos casos abertos, com estado). Turno é contexto no rodapé, não navegação. Nunca repete a fila. |
| Breadcrumb | Só nas páginas de caso (Casos · visualização → caso → Mensagem). Nas visualizações não aparece: o título Casos já diz onde se está. |
| Progress | Janela de cancelamento do envio (10 s), em âmbar. |
| Avatar | Três autores, sempre distintos: Aurelia (disco íris com faísca), Sofia (disco tinta, SM), hóspede (disco neutro com iniciais). |
| Tooltip | Nome de um marcador da Timeline (serviço confirmado, vencimento da pré-reserva) e de controles recolhidos. |

## 5. Composição

Antes de compor uma tela: objetivo, informação necessária, decisão, ação, consequência, feedback. A ordem de leitura segue essa sequência.

- **Causalidade.** O que modifica um resultado vem antes dele na leitura (acima ou à esquerda).
- **Proximidade.** A ação fica junto do conteúdo que ela afeta; o feedback aparece onde a ação aconteceu.
- **Hierarquia.** Peso visual = peso operacional. Segurança > prazo curto > o resto.
- **Região comum.** Cartão, tabela e painel lateral delimitam o que pertence junto.
- **Reconhecimento.** Regras, limites e prazos que pesam na decisão ficam à vista na tela da decisão.

### Um modelo de casos, três visualizações

A unidade é o caso. `src/data/cases.ts` define todos (Hartley, Nakamura, Okafor, os que aguardam fornecedor e os 31 concluídos pela Aurelia) com os mesmos campos: hóspede, quarto, natureza, segurança, prazo para agir, data da experiência, dependências, contexto, limites e histórico. `src/product/model.ts` (`useCases()`) deriva o estado vivo de cada um a partir da sessão: estado, responsável, status, fila de envio, quando volta. As três visualizações leem só isso; nenhuma tem estado próprio nem fluxo de intervenção próprio.

| Visualização | Rota | Pergunta | Organização |
|---|---|---|---|
| Inbox (padrão) | `/aurelia` | O que precisa de mim? | tabela agrupada: Precisa de você hoje (segurança, depois prazo) / esta semana / Com a Aurelia / Concluídos (recolhido) |
| Timeline | `/aurelia/timeline` | O que vem por aí, e onde colide? | estadias em 8 dias; prazo para agir acima da estadia, experiência sobre ela; dependência (mesmo quarto) como estadia ligada |
| Kanban | `/aurelia/kanban` | De quem é o próximo passo? | quatro colunas, os estados do modelo: Precisa de você / Em andamento com a Aurelia / Aguardando resposta ou fornecedor / Concluído |

- **Kanban sem arrastar.** O estado muda pelo que acontece no caso (envio, resposta, encaminhamento). Mover um cartão à mão confirmaria um serviço ou pularia uma autorização; a tela diz isso em uma linha.
- **Estado ≠ responsável.** Assumir um caso muda o responsável, não a coluna ("Aguarda James Hartley · com você").
- **Cabeçalho único** (`CasesFrame`): título Casos, seletor e Síntese à esquerda; abaixo, o resumo (quantos precisam de você, próximo prazo, hóspedes). A escolha fica em `session.perspective`.
- **Detalhes do caso** (`CaseDetails.tsx`): o mesmo padrão em qualquer visualização. Fixos no topo: natureza, estado, título, hóspede; propriedades críticas (Agir até ou Volta para você, Experiência, Responsável ou Aguarda, pré-reserva quando houver); síntese da Aurelia em uma frase. Abaixo, abas. "Abrir em página" (`/aurelia/casos/:id`) mostra o mesmo conteúdo com Intervenção e Comunicação na área principal; o Hartley tem área de trabalho própria (caso, mensagem, acompanhamento).
- **Síntese** (antigo Briefing): popover calculado dos casos e da sessão. Uma frase, o que mudou desde o início do turno, números que levam ao Kanban. Não reconta casos e não responde perguntas livres. `/aurelia/briefing` abre a síntese sobre a visualização preferida.
- **Simulado é marcado.** Respostas do chef, da recepção e dos hóspedes nos casos Nakamura e Okafor só acontecem por um botão tracejado com frasco (`Simulate`) e ficam marcadas "dado simulado" no histórico e no contexto.

| Superfície | Ordem na tela |
|---|---|
| Inbox | linhas de grupo → linhas (Caso com resumo, Hóspede, Natureza, Com, Prazo). Estado só aparece quando não é o óbvio do grupo (fila de envio, protocolo recebido). |
| Kanban | uma linha "Sem arrastar" → colunas com contagem e o que significam → cartões: natureza (e estado quando especial), título, hóspede e quarto, responsável, o que aguarda ou o próximo passo, prazo. Concluídos compactos. Segurança com borda vermelha à esquerda. |
| Timeline | filtro de estadias + legenda → grade (hóspede, 8 dias, linha do agora; estadias ligadas logo abaixo) → marcadores abrem os Detalhes. |
| Detalhes do caso | natureza e estado → título → hóspede → propriedades críticas → síntese → abas: Contexto (propriedades com fonte, estadia, fornecedor, ligações, limites recolhidos), Atividades (histórico), Intervenção (o que decide), Comunicação (o que sai ao hóspede e o que já saiu). |
| Caso (Hartley) | título e propriedades críticas → síntese da Aurelia e Pedido original (popover); O que não muda sob demanda → Alternativas contra as condições do pedido → Como apresentar: O que você sabe (causa, à esquerda) → Sugestão da Aurelia → barra de ação abaixo da área que rola. Lateral: Contexto e Atividades, as mesmas abas do painel. |
| Mensagem | Abordagem à esquerda (rola sozinha) → e-mail à direita: cabeçalho, corpo que rola, barra de envio fixa no rodapé do cartão, descrevendo o conteúdo que sai. |
| Acompanhamento | dono e Assumir/Devolver → envio (fila com progresso e Cancelar, ou Enviada) → Quando volta para você (4 condições) → Em andamento (detalhe sob demanda). Mesmo painel do caso. |

Barras de ação nunca ficam por cima do conteúdo: ficam fora da área que rola (caso) ou no rodapé de um cartão cujo corpo rola (mensagem).

## 6. Interação

- Estados nativos do shadcn em todos os controles: hover, `focus-visible` (anel forest de 3 px), selecionado (`data-state=checked/active`), desabilitado, inválido (`aria-invalid`).
- Prevenção: nota digitada e não usada é avisada no caso, na mensagem e bloqueia o envio; edição feita na versão com aniversário bloqueia o envio quando a surpresa é escolhida, até usar o texto da Aurelia ou manter a edição; edição anterior a uma mudança de abordagem é avisada no parágrafo.
- Recuperação: remover a nota tem Desfazer no lugar e não muda a abordagem escolhida; salvar no perfil tem Desfazer; envio tem 10 s para cancelar e volta à mensagem com tudo como estava.
- Continuidade: estado em `sessionStorage` (`src/session.tsx`), endereço só diz onde se está (visualização, caso aberto, aba e filtro também na URL); trocar de visualização mantém o caso e a aba abertos e não altera nada; Recentes guarda os últimos casos abertos; Voltar do navegador nunca reabre o envio; a lateral e o breadcrumb levam de volta à visualização e ao caso no estado em que ficaram.
- Movimento: troca de visualização com fade + deslocamento de 4 px (200 ms) só no corpo, o cabeçalho fica parado; os Detalhes do caso entram pela direita; accordion abre com altura animada; reordenação dos parágrafos com `motion` (posição, 300 ms); tudo respeita `prefers-reduced-motion`. Sem toasts.

## 7. Conteúdo

Português no produto; mensagens ao hóspede em inglês. Frases curtas, sem defender a interface dentro dela. Antes de acrescentar texto, tentar componente, agrupamento, estado ou ícone com rótulo. Regras de autorização ditas com precisão: A exige confirmação do hóspede; B exige autorização por escrito; sem verba do hotel.

## 8. O que não fazer

- Criar componente quando uma composição do shadcn resolve.
- Mudar variantes existentes do shadcn; estender só com tokens.
- Usar âmbar, vermelho, verde de sucesso ou íris como decoração.
- Usar o verde da marca para dizer "feito".
- Criar um fluxo de intervenção dentro de uma visualização: todas abrem os mesmos Detalhes do caso.
- Permitir arrastar no Kanban, ou qualquer atalho que mude estado sem o acontecimento que o justifica.
- Simular interpretação livre (campo de pergunta na síntese) que o protótipo não tem.
- Mostrar resposta de fornecedor, recepção ou hóspede sem marcá-la como simulada.
- Criar um estado de caso que o modelo não tem só para encher uma coluna.
- Repetir na lateral o que a área principal já mostra.
- Pôr o resultado antes da intenção que o produz.

## 9. Case study

As páginas `/`, `/explore`, `/decide` e `/fundamentos` usam a mesma fundação do produto: componentes de `src/components/ui`, tokens de `src/index.css`, Inter, Lucide. Não há CSS próprio. A composição é narrativa e muda com o argumento de cada seção, sem imitar o layout operacional. Onde mexer em cada peça: [CASE_STUDY.md](CASE_STUDY.md).

- Moldura e peças comuns em `src/pages/Site.tsx`: `SiteFrame` (navegação, CTA "Abrir a Aurelia", "A seguir"), `Lead` (h1/h2/h3 com kicker), `Shot` (recorte real com marcadores numerados) e `PinNotes`.
- Títulos dizem uma ideia, sem ponto final quando são uma frase só.
- Imagens do produto só como recortes reais por componente (`public/case/`), nunca maquete. Os três conceitos originais aparecem como wireframes neutros (`public/concepts/wireframe-*.svg`), sem a linguagem visual de produto.
- Comparações em `Table`; adequação ao contexto com ícone e palavra neutros (Vale mais, Apoia, Custa mais), nunca placar ou semáforo. Kanban não aparece como conceito original.

## 10. Anatomia da Aurelia

Peça isométrica única (`src/components/anatomy/`), só em Decidir: três perspectivas, um caso, o ciclo entre a concierge (forest, metade da frente do anel) e a Aurelia (íris tracejada, metade de trás). Seis momentos, toca uma vez ao entrar na tela, para na composição completa; com `prefers-reduced-motion` não anima. A linguagem isométrica não se repete em outras páginas.
