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
| `--primary` / `--ring` | `#123f34` (forest) | marca, ação principal (CTA), item selecionado na troca de perspectiva, anel de foco |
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
| `--success` / `-muted` | `#17804f` / `#e6f4ec` | feito ou confirmado. Verde próprio, mais claro e saturado que a marca | serviços confirmados, condição atendida, "Enviada" |
| `--warning` / `-muted` | `#9a5b00` / `#fdf3e0` (âmbar) | atenção: condição quebrada, prazo < 3 h, divergência, autorização por escrito | "Precisa de você", X na comparação, pendências da mensagem, retorno "Decidir" |
| `--destructive` / `-muted` | `#b42318` / `#fdeceb` | risco: segurança do hóspede, erro, ação destrutiva | badge Segurança, "Recomeçar do início" |
| `--ai` / `-muted` | `#5b47b8` / `#f1eefb` (íris) | atuação da Aurelia. Sempre com a faísca (Sparkles) e o nome, nunca só a cor | avatar, sugestão, "Com a Aurelia", trecho que veio da nota |
| neutro | `--muted`, `outline` | informação e estado sem urgência | Aguardando fornecedor, natureza do caso |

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

Regras de uso:

| Componente | Regra |
|---|---|
| Button | Uma ação primária por região (Revisar mensagem, Enviar, Usar neste caso quando há texto, Abrir caso). `outline` para secundárias, `ghost` para baixo peso dentro de cartões (Remover, Descartar), `link` para Desfazer. Com pendência, Enviar fica `disabled` (aparência nativa do shadcn) e um botão `outline` âmbar ao lado, "Ir para a pendência", leva ao primeiro item aberto. Nenhum botão parece ativo sem enviar. |
| Badge | Informação, nunca ação. Estado = ícone + palavra. `outline` para natureza e estado neutro; semânticas da tabela acima. |
| Alert | Diz o que aconteceu, a consequência e a saída, com as ações dentro. Nunca some por tempo. Variante pela semântica, não pela ênfase. |
| Table | Tabela é tabela: a linha nunca é link. O único controle da linha (título do caso, nome da frente) cobre a linha com `after:absolute after:inset-0` e recebe o anel de foco. Grupos (Hoje, Esta semana) são linhas de grupo. |
| Card | Agrupa uma pergunta e sua resposta (Alternativas, Abordagem, Quando volta para você). Cartão com tabela usa `py-0 gap-0` e cabeçalho com borda. |
| RadioGroup + Field | Escolha com consequência = cartão de rádio (`FieldLabel` > `Field` > `RadioGroupItem` + `FieldContent`): título, valor e efeito visíveis antes de escolher. |
| Tabs | Vistas de uma mesma lista (Inbox: Precisa de você / Com a Aurelia / Concluídas). Vista na URL (`?vista=`). |
| ToggleGroup | Troca de perspectiva (Inbox, Timeline, Briefing) no cabeçalho do turno: `outline`, `sm`, item ativo em forest. Filtro de estadias da Timeline (`?estadias=`), ativo em `accent`. |
| Accordion | Perguntas preparadas do Briefing, com resposta fixa e a hipótese dita. Nunca um campo de texto livre. |
| Popover | Fonte de uma afirmação (Pedido original) e o selo Demonstração. Fecha com Esc. |
| AlertDialog | Só para perda de trabalho (Recomeçar, ponte do case study). Ação segura com foco inicial. |
| Sidebar | `variant="inset"`, `collapsible="icon"`. Só navega: Turno (contagem de hoje; abre a última perspectiva escolhida) e Recentes (o caso aberto, com estado). Nunca repete a fila. |
| Breadcrumb | Sempre o caminho completo; o último item é a página atual. No caso, "Turno" volta à perspectiva de onde ela veio. |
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

### Três perspectivas, um núcleo

O turno tem três portas de entrada para o mesmo trabalho. Elas compartilham sessão (`src/session.tsx`), dados (`src/data/scenario.ts`) e a leitura do estado (`useShift()` em `src/product/shared.tsx`): hóspedes, casos, estados, prioridades, regras, caso, mensagem e acompanhamento são os mesmos. Nenhuma perspectiva tem fluxo de intervenção próprio: todas levam a `/aurelia/casos/hartley`.

| Perspectiva | Rota | Pergunta | Organização |
|---|---|---|---|
| Inbox (padrão) | `/aurelia` | O que precisa de mim agora? | tabela agrupada Hoje / Esta semana, segurança primeiro, depois prazo |
| Timeline | `/aurelia/timeline` | O que vem por aí, e onde colide? | estadias em 8 dias; prazo para agir acima da estadia, experiência sobre ela, antecedência tracejada; painel da estadia (`?hospede=`) |
| Briefing | `/aurelia/briefing` | O que mudou e o que importa hoje? | passagem de turno escrita a partir do estado; mesma ordem da Inbox; ações contextuais e perguntas preparadas |

Cabeçalho compartilhado (`TurnoFrame`): título, resumo (decisões, próximo prazo, hóspedes) e a troca de perspectiva. A escolha fica em `session.perspective`; trocar não muda nada do trabalho.

| Superfície | Ordem na tela |
|---|---|
| Inbox | abas Precisa de você / Com a Aurelia / Concluídas → tabela agrupada Hoje / Esta semana. Depois do envio, alerta "Hartley saiu da sua fila" com caminho para o acompanhamento. |
| Timeline | filtro de estadias + legenda → grade (hóspede, 8 dias, linha do agora) → painel: prazos para agir e chegadas, ou a estadia selecionada (estado, eventos em ordem, feito pela Aurelia, Abrir caso). |
| Briefing | passagem de turno (frase de síntese, números que levam às listas) → Precisa de você hoje (mesma ordem; a linha dos Hartley acompanha o que a Sofia já fez) → Mais adiante → lateral: Com a Aurelia, Movimento de hoje. |
| Caso | cabeçalho → alerta do conflito com a fonte → Alternativas contra as condições do pedido → Como apresentar: O que você sabe (causa, à esquerda) → Sugestão da Aurelia (ordem, porquê, aniversário, o que pedir a cada opção; mostra a escolha da Sofia quando difere) → barra de ação abaixo da área que rola. Painel lateral: Perfil, Limites, Serviços, Estadia, Atividade. |
| Mensagem | Abordagem à esquerda (rola sozinha) → e-mail à direita: cabeçalho, corpo que rola, barra de envio fixa no rodapé do cartão, descrevendo o conteúdo que sai. |
| Acompanhamento | dono e Assumir/Devolver → envio (fila com progresso e Cancelar, ou Enviada) → Quando volta para você (4 condições) → Em andamento (detalhe sob demanda). Mesmo painel do caso. |

Barras de ação nunca ficam por cima do conteúdo: ficam fora da área que rola (caso) ou no rodapé de um cartão cujo corpo rola (mensagem).

## 6. Interação

- Estados nativos do shadcn em todos os controles: hover, `focus-visible` (anel forest de 3 px), selecionado (`data-state=checked/active`), desabilitado, inválido (`aria-invalid`).
- Prevenção: nota digitada e não usada é avisada no caso, na mensagem e bloqueia o envio; edição feita na versão com aniversário bloqueia o envio quando a surpresa é escolhida, até usar o texto da Aurelia ou manter a edição; edição anterior a uma mudança de abordagem é avisada no parágrafo.
- Recuperação: remover a nota tem Desfazer no lugar e não muda a abordagem escolhida; salvar no perfil tem Desfazer; envio tem 10 s para cancelar e volta à mensagem com tudo como estava.
- Continuidade: estado em `sessionStorage` (`src/session.tsx`), endereço só diz onde se está (perspectiva, aba, filtro e estadia selecionada também na URL); trocar de perspectiva não reinicia nem altera nada; Voltar do navegador nunca reabre o envio; a lateral e o breadcrumb levam de volta à perspectiva e ao caso no estado em que ficaram.
- Movimento: troca de perspectiva com fade + deslocamento de 4 px (200 ms) só no corpo, o cabeçalho fica parado; painel da estadia entra pela direita (200 ms); accordion abre com altura animada; reordenação dos parágrafos com `motion` (posição, 300 ms); tudo respeita `prefers-reduced-motion`. Sem toasts.

## 7. Conteúdo

Português no produto; mensagens ao hóspede em inglês. Frases curtas, sem defender a interface dentro dela. Antes de acrescentar texto, tentar componente, agrupamento, estado ou ícone com rótulo. Regras de autorização ditas com precisão: A exige confirmação do hóspede; B exige autorização por escrito; sem verba do hotel.

## 8. O que não fazer

- Criar componente quando uma composição do shadcn resolve.
- Mudar variantes existentes do shadcn; estender só com tokens.
- Usar âmbar, vermelho, verde de sucesso ou íris como decoração.
- Usar o verde da marca para dizer "feito".
- Criar um fluxo de intervenção dentro de uma perspectiva: todas levam ao mesmo caso.
- Simular interpretação livre (campo de pergunta no Briefing) que o protótipo não tem.
- Repetir na lateral o que a área principal já mostra.
- Pôr o resultado antes da intenção que o produz.

## 9. Case study

As páginas `/`, `/explore`, `/decide` e `/fundamentos` usam a mesma fundação do produto: componentes de `src/components/ui`, tokens de `src/index.css`, Inter, Lucide. Não há CSS próprio (os antigos `tokens.css` e `Site.module.css` foram removidos). A composição é mais narrativa (coluna larga, títulos 36/600, seções espaçadas) sem imitar o layout operacional.

- Moldura: `SiteFrame` (`src/pages/Site.tsx`) com navegação, CTA "Abrir a Aurelia" e "A seguir" no rodapé.
- Conteúdo das perspectivas numa fonte só: `src/pages/perspectives.tsx` (usada por Visão geral, Explorar e Decidir).
- Comparações em `Table`; adequação ao contexto com ícone e palavra neutros (Vale mais, Apoia, Custa mais, Mesmo caso), nunca placar ou semáforo.
- Imagens das perspectivas em `public/perspectivas/` são capturas do próprio produto (1440×900).

## 10. Reservado

A peça "Anatomia da Aurelia" (Entender, Intervir e Continuar como ciclo operacional) entra na Fundamentação, acima da faixa "Quem está com o caso", numa etapa própria. Ainda não implementada.
