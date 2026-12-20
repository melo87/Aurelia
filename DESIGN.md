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

Em uso: accordion, alert, alert-dialog, avatar, badge, breadcrumb, button, card, dropdown-menu, field (+ label), kbd, popover, progress, radio-group, separator, sidebar (+ sheet, skeleton, input, tooltip), spinner, table, tabs, textarea, toggle, toggle-group, tooltip. Nada mais fica instalado: componente novo entra quando houver um problema que ele resolve.

## 2. Tokens (`src/index.css`)

Base **Stone** oficial do shadcn, em oklch, sem alteração nos neutros. Fora dela, só quatro decisões da Aurelia: forest (identidade e ação principal), íris (Aurelia), cores de estado operacional e ajustes de contraste. Superfícies, tons, bordas e sombras têm função: separar regiões, agrupar, indicar estado. Nada de valor arbitrário fora da escala do Tailwind.

### Neutros (Stone, intactos)

| Token | Valor | Uso |
|---|---|---|
| `--background` / `--card` / `--popover` | `oklch(1 0 0)` | superfície de trabalho |
| `--foreground` | `oklch(0.147 0.004 49.25)` | texto principal |
| `--muted-foreground` | `oklch(0.49 0.012 58)` | propriedades, texto secundário |
| `--muted` / `--secondary` / `--accent` | `oklch(0.97 0.001 106.424)` | cabeçalho de tabela, linha de grupo, hover, item ativo |
| `--border` | `oklch(0.923 0.003 48.717)` | divisores e contornos (decorativo) |
| `--ring` | `oklch(0.709 0.01 56.259)` | anel de foco neutro, como no shadcn |
| `--sidebar*` | valores Stone do shadcn | moldura do app |
| `--radius` | `0.625rem` | raios derivados por multiplicação (sm 0,6× · md 0,8× · lg 1× · xl 1,4× · 2xl 1,8×) |

### Decisões da Aurelia

| Token | Valor | Por quê |
|---|---|---|
| `--primary` | `oklch(0.333 0.053 173.8)` (forest) | identidade; ação principal. Nunca sinônimo de "feito" |
| `--input` | `oklch(0.67 0.012 56.259)` | contorno de controle a 3:1 (o Stone original fica abaixo) |
| `--destructive` | `oklch(0.505 0.2 27.5)` | escurecido para 6:1 em texto; mais saturado (06/12) |
| `--annotation` / `-foreground` / `-line` | `oklch(0.957 0.017 308.3)` / `oklch(0.42 0.14 299.5)` / `oklch(0.632 0.13 301.6)` | anotações de design no case study, em violeta claro da Aurelia (decisão do Léo, 07/12: o case ainda não é o produto): nota sem contorno, destaque em contorno violeta tracejado (nunca anel sólido); nunca no produto |

### Estado

Um sentido por cor, igual em todas as superfícies. A cor nunca é o único sinal: sempre ícone e palavra. A maior parte da interface é neutra. `--x-muted` é a própria cor a 10% sobre o fundo (`color-mix`), não um valor solto.

| Token | Valor | Sentido | Onde aparece |
|---|---|---|---|
| `--success` | `oklch(0.49 0.14 150.5)` | feito ou confirmado | serviço confirmado, condição atendida, Concluídos |
| `--warning` | `oklch(0.555 0.163 49)` (âmbar vivo) | atenção: condição quebrada, prazo < 3 h, autorização por escrito | Precisa de você, X na comparação, pendências |
| `--destructive` | ver acima | risco: segurança do hóspede, erro, ação destrutiva | badge Segurança, Recomeçar |
| `--ai` | `oklch(0.492 0.16 299.5)` (violeta, #7045ad; 6,7:1 no branco, 5,9:1 no ai-muted) | ícones, identidade, sugestões e texto de autoria da Aurelia, sempre com o símbolo e o nome. Exclusivo da Aurelia; sem gradiente, brilho ou efeito holográfico | avatar, Aurelia sugere, Sugerida, Síntese, Com a Aurelia |
| `--ai-accent` | `oklch(0.632 0.13 301.6)` (#9875cb) | sublinhados, marcadores e detalhes; nunca texto (3,7:1) | sublinhado do trecho da IA, Anatomia |
| `--ai-highlight` | `oklch(0.915 0.037 306.4)` (#e9ddf7) | trecho inserido ou modificado pela Aurelia (texto continua em foreground neutro) | `.explain-mark`, rascunho |
| `--ai-muted` | `oklch(0.957 0.017 308.3)` (#f4eefa) | fundos de botões, superfícies e sugestões | chip Síntese, cartão de sugestão |
| `--ai-border` | `oklch(0.868 0.048 307.2)` (#dcceed) | bordas de elementos da Aurelia | chip Síntese, cartão de sugestão |

Texto sobre branco acima de 4,5:1 em todas as cores de estado; contorno de controle 3:1. `--border` é só decorativo: nunca é o único limite de um controle.

## 3. Tipografia e espaço

| Papel | Classe | Exemplo |
|---|---|---|
| Título de página e de caso | `text-2xl font-semibold tracking-tight` (24 px; não reduzir no drawer) | Todos os casos, Barco ao pôr do sol no domingo |
| Título de cartão | `CardTitle` (16/600) | cartões do case study e da /sistema |
| Título de seção | `text-sm font-semibold` | Problema identificado, Encaminhamento, Restrições e autorizações |
| Título de decisão (substantivo, nunca pergunta) | `text-base font-semibold` + ícone do tipo `size-4` muted + descrição `text-sm` muted | Opções, Encaminhamento |
| Preço principal | `text-2xl font-semibold tracking-tight tabular-nums` | €1.400 |
| Corpo e tabela | `text-sm` (14) | células, descrições |
| Meta e cabeçalho de painel | `text-xs` (12), `text-muted-foreground` | prazos relativos, "Perfil" |
| Números | `tabular-nums` | €1.400, 18:00 |
| Mensagem ao hóspede | `text-sm leading-relaxed`, `lang="en"` | corpo do e-mail |
| Título do case study | `text-4xl font-semibold tracking-tight` | A Aurelia opera. A concierge assume a exceção. |
| Abertura do case study | `text-lg text-muted-foreground` | parágrafo de abertura |
| Título de seção do case study | `text-2xl font-semibold tracking-tight` | Prazo para agir não é a data da experiência |
| Anotação de design | `Note`: `text-sm` sobre `--annotation` | "Ter 18:00. A pré-reserva vence qui 18:00." |
| Termo técnico | `Term`: `text-xs font-medium` sobre `muted` | Exception-based management |

Só a escala do Tailwind (`text-xs`…`text-4xl`); nada de `text-[Npx]`. Em dados, título e valor em `text-foreground` (título `font-medium`), propriedades em `text-muted-foreground`.

Mínimo de 12 px para texto (exceção: iniciais dentro de avatares, decorativas). Caixa normal em rótulos, sem caixa alta espaçada. Sem serifa em lugar nenhum: a marca é o monograma "A" em forest + "Aurelia" em Inter 600.

Espaço em múltiplos de 4. Produto: cabeçalho e visualizações `px-6`; caso no drawer `px-6 py-4`, expandido `px-8.5 py-6` com coluna de até 1020 px; blocos `gap-5`/`gap-6`; case study: coluna `max-w-6xl`, seções `gap-16`; cartões `px-5 py-4`; painel lateral `px-5 py-4` por seção; tabela com primeira coluna em `pl-4`/`pl-5` alinhada ao título do cartão.

## 4. Componentes: variantes e o que foi estendido

Só três arquivos do shadcn foram tocados, todos acrescentando variantes com tokens da seção 2, sem mudar as existentes:

- `badge.tsx`: `warning`, `success`, `ai`.
- `alert.tsx`: `warning`, `success`, `ai`.
- `index.css`: tokens semânticos.

Adicionados do registro do shadcn (new-york), sem alteração: `dialog.tsx` e `command.tsx` (cmdk).

Regras de uso:

| Componente | Regra |
|---|---|
| Button | Uma ação primária por tarefa, no rodapé do caso (Revisar mensagem, Enviar para…, Encaminhar ao chef); dentro do conteúdo só ações locais (Usar no caso quando há texto, Adicionar). `outline` para secundárias, `ghost` para baixo peso dentro de cartões (Remover, Descartar), `link` para Desfazer. Com pendência, Enviar fica `disabled` (aparência nativa do shadcn) e um botão `outline` âmbar ao lado, "Ir para a pendência", leva ao primeiro item aberto. Nenhum botão parece ativo sem enviar. |
| Badge | Informação, nunca ação. Estado = ícone + palavra. `outline` para natureza e estado neutro; semânticas da tabela acima. |
| Alert | Diz o que aconteceu, a consequência e a saída, com as ações dentro. Nunca some por tempo. Variante pela semântica, não pela ênfase. |
| Table | Data Table contínua, sem linhas de grupo: `table-fixed`, mesma linha para todos os estados. Larga (área ≥ 1000 px, sem drawer): Caso (título; tipo ou Segurança), Hóspede (nome; quarto ou chegada · VIP), Status (ícone + texto do estado), Responsável (avatar + Você/Aurelia), Agir até, Próxima ação (uma linha; a leitura completa fica no caso). Compacta (drawer aberto ou área estreita): nome do hóspede e tipo dentro de Caso; ficam Status (numa linha) e Agir até; responsável e próxima ação ficam no drawer. Fonte igual nas duas; cabeçalho só rótulo, sem fundo. A linha nunca é link: o título do caso cobre a linha com `after:absolute after:inset-0` e recebe o anel de foco. Título e nome do hóspede quebram linha em vez de truncar. |
| Células do caso (`caseui.tsx`) | `GuestLine` (avatar, nome, quarto · VIP), `KindLabel` (texto; só segurança vira `SafetyBadge`), `OwnerState` (responsável como valor, estado como propriedade com ícone e cor), `Due actOnly` (prazo da concierge; `—` quando não há ação dela). Prazo para agir e data da experiência nunca dividem a mesma coluna. |
| Card | Agrupa uma pergunta e sua resposta (as duas alternativas lado a lado, a mensagem em revisão). Raio 8 px, borda 1 px, sem sombra. Cartão com tabela usa `py-0 gap-0` e cabeçalho com borda. |
| RadioGroup + Field | Escolha com consequência = cartão de rádio (`FieldLabel` > `Field` > `RadioGroupItem` + `FieldContent`): título, valor e efeito visíveis antes de escolher. |
| Aurelia sugere / Pedido (`Analysis`) | Símbolo da Aurelia (`AureliaMark`) + rótulo íris 14/500 + uma ou duas frases sem caixa. Só a leitura do passo atual (`brief`); passo sem recomendação não mostra nenhuma, nunca a de um passo anterior. Quando o caso tem opções com "Sugerida" (Hartley, Nakamura, Okafor), o bloco vira o acordeon *Pedido* (contorno `rounded-lg`, um passo acima do `rounded-md` das alternativas; chega FECHADO, com o símbolo da Aurelia girando devagar (`.pedido-pulse`: uma volta em 1,8 s e uma pausa, ciclo de 3,2 s, nada com movimento reduzido) até ser aberto; aberto ou fechado, fica como ela deixou ao trocar de aba; gatilho "Pedido · Resumo da Aurelia" com o símbolo da Aurelia; os grifos dizem "Usado pela Aurelia" no title) com a demanda em `muted-foreground` (os grifos voltam a `foreground`, com o fundo `ai-highlight` dos trechos da IA), os pontos centrais grifados como os trechos da IA (`brief.marks`); a saída fica no cartão sugerido ("Sugerida", uma palavra). |
| Evidência e condição (`Evidence`) | Uma régua de ícones para todos os casos: fato (FileText neutro, inclusive risco constatado), condição satisfeita (CheckCircle verde, só quando de fato satisfeita), dependência externa (Hourglass; Building2 para equipe), aceite do hóspede (MessageCircle), autorização financeira/escrita ou bloqueio efetivo (Lock âmbar). Fato 14/500, fonte 12/400. Notas neutras sem ícone. |
| Registro de decisão (`DecisionRecord`) | Decisão já tomada, lida de volta: ClipboardCheck neutro + título 14/600 + detalhe/valor. Sem rádio desabilitado, sem "Sugerida". Escolha histórica não é serviço confirmado. Na revisão do Hartley, "Alterar" reabre a escolha no mesmo componente. |
| Aviso de segurança (`CaseNotice`) | ShieldAlert + texto específico em `destructive` sobre `destructive-muted`, entre a origem e as abas, legível em qualquer aba. Diz o risco e o bloqueio real; não se repete nas regiões abaixo. |
| Tabs | Abas do caso (Intervenção, Comunicação, Atividades, Contexto), variante `line`, faixa própria (não filha do accordion), alinhadas à esquerda com `gap-5` (20 px), cada aba do tamanho do seu texto, sublinhado de 2 px só na ativa; 24 px acima da faixa e 20 px do separador ao conteúdo. Aba na URL (`?aba=`); a primeira aba vem do estado ao abrir (Intervenção quando precisa de você, Contexto nos demais) e não muda sozinha depois. |
| ToggleGroup | Troca de visualização (Inbox, Timeline, Kanban): controle segmentado sobre `muted`, à esquerda, onde o drawer nunca o cobre; leva junto escopo, caso, aba e expandido. Faixa de escopos (`ScopeFilters`, `SCOPES`): Precisa de você, Todos, Com a Aurelia, Aguardando, Concluídos, cada um com ícone Lucide na cor do estado, contagem viva do modelo e estado selecionado (`bg-muted`); um tamanho só, o pequeno (ícone, rótulo, número, 32 px de altura), com ou sem caso aberto (20/12), numa linha com rolagem horizontal local, sem barra visível; quando há itens além da borda, um esmaecimento indica a continuação e o item focado pelo teclado rola para a vista. A Inbox abre em **Precisa de você** (20/12), com Todos a um clique; Timeline e Kanban abrem em Todos. São filtros (`?escopo=`, omitido quando é o padrão da visualização) compartilhados por Inbox, Timeline e Kanban (Kanban filtrado mostra só a coluna do estado), não páginas nem cartões de dashboard. Tom do aniversário (Mencionar · Guardar como surpresa), `outline` `sm`. Filtro de estadias da Timeline (`?estadias=`), mesmo padrão. |
| Accordion | O que é estável e consultável fica recolhido (Limites de autonomia da Aurelia); o que decide fica aberto. |
| Popover | Síntese da Aurelia (ao lado do seletor, em qualquer visualização), O que não muda, e o selo Demonstração. Fecha com Esc (sem fechar o caso). |
| Superfície do caso | Composição própria (`section[data-case-panel]`), não `Sheet`: drawer de 574 px irmão da área de trabalho, `border-l`, sem sombra nem overlay; outra linha troca o caso no mesmo lugar; Expandir ocupa a área inteira com os mesmos componentes; Expandir/Recolher e Fechar ficam no canto superior direito da superfície (no drawer, ao lado do status; expandido, no canto da área, fora da coluna de 1020 px, 11/12). Fecha com X ou Esc e devolve o foco a quem abriu. Caso, aba e expandido na URL. |
| Command + Dialog | Busca (⌘K / Ctrl K, botão no cabeçalho): `Dialog` + `Command` com `shouldFilter={false}`, porque a ordem vem de `searchCases` (nome, quarto, título, natureza, serviço, termos de contexto, sinônimos simples). Cada resultado diz por que apareceu. Abre os mesmos Detalhes. Nunca chamada de semântica. |
| AlertDialog | Só para perda de trabalho (Recomeçar, ponte do case study). Ação segura com foco inicial. |
| Sidebar | Sidebar nativo, `variant="inset"` (13,5 rem, fundo `sidebar`; a área de trabalho é um bloco com cantos `rounded-xl` e 8 px de respiro, também com a lateral recolhida), `collapsible="icon"`. Uma entrada principal só, **Casos** (Layers), a superfície inicial; sem Home nem Dashboard. Os escopos moram no workspace (ver ToggleGroup). Recentes como navegação secundária. Com um caso aberto no drawer, um véu leve (`bg-background/45`, sem bloquear clique) recua a lista e some quando o ponteiro está nela. Abrir a Aurelia pelo case sempre zera a simulação (10/12); qualquer recarga também zera; navegar dentro do produto (e o Voltar) mantém o estado. Abrir um caso recolhe a lateral para ícones (só quando o caso aberto muda; reaberta à mão, fica). Rodapé: Demonstração (FlaskConical, abre o painel do ambiente) e o perfil da concierge numa faixa de 65 px, a mesma altura do rodapé do caso, para os dois divisores ficarem na mesma linha. |
| Breadcrumb | No cabeçalho de 48 px: *Casos / escopo*; com o caso expandido, *Casos / título do caso*, e Casos recolhe para a visualização. |
| Progress | Janela de cancelamento do envio (4 s; era 10 s, depois 6 s, até 11/12), no verde da marca (um passo normal, não um alerta; o texto do rodapé fica neutro): a própria borda superior do rodapé enche (2 px), sem cartão nem texto sobre ela (10/12). A contagem fica uma vez só, no rótulo do rodapé ("Aguardando envio · sai em N s"), ao lado de Cancelar envio. |
| Marca institucional | `src/components/aurelia-brand.tsx`: o mesmo símbolo em verde da plataforma (`--primary`, #123f34), sem container, wordmark Plus Jakarta Sans 18/600 (`font-brand`, só no wordmark), tracking −0,02 em; símbolo 24 px, gap 8 px no cabeçalho do case; na lateral do produto, símbolo 28 px e wordmark 21 px. Também no favicon. Na lateral, abaixo da marca, o workspace do cliente (monograma neutro PL, Palazzo Lumen, Concierge), sem seletor; recolhida, ficam o símbolo e o PL. Verde = a plataforma; violeta = a inteligência em atuação. |
| Símbolo da Aurelia | `src/components/aurelia-mark.tsx`: quatro pétalas em hélice (desenho do Léo, 32×32), `currentColor`, mesma API de um ícone Lucide. Substitui a faísca genérica de IA. Sempre ao lado do nome ou de um rótulo; nunca sozinho, nunca com gradiente ou brilho. |
| Avatar | Três autores, sempre distintos: Aurelia (disco íris com o símbolo), Sofia (foto da concierge só no perfil da lateral, `SofiaAvatar photo`: `public/people/sofia-marchetti.webp`, recorte 192 px de foto de Oleg Ivanov na Unsplash+ (licença Unsplash+), escolhida pelo Léo. Nas listas, na tabela, no Kanban, na Timeline e nas mensagens, disco tinta com SM: rosto repetido numa coluna pesa mais do que informa), hóspede (disco neutro com iniciais). |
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
| Inbox (padrão) | `/aurelia` | O que precisa de mim? | tabela contínua com status em cada linha, ordenada por Prioridade (precisa de você: segurança, depois prazo; depois com a Aurelia e aguardando; concluídos por último) ou por Prazo de ação; Filtros: Agir hoje, Segurança, VIP |
| Timeline | `/aurelia/timeline` | O que vem por aí, e onde colide? | estadias em 8 dias; prazo para agir acima da estadia, experiência sobre ela; dependência (mesmo quarto) como estadia ligada |
| Kanban | `/aurelia/kanban` | De quem é o próximo passo? | quatro colunas, os estados do modelo: Precisa de você / Em andamento com a Aurelia / Aguardando resposta ou fornecedor / Concluído |

- **Kanban sem arrastar.** O estado muda pelo que acontece no caso (envio, resposta, encaminhamento). Mover um cartão à mão confirmaria um serviço ou pularia uma autorização; a tela diz isso em uma linha.
- **Estado ≠ responsável.** Assumir um caso muda o responsável, não a coluna ("Aguarda James Hartley · com você").
- **Cabeçalho** (`SiteHeader` + `CasesFrame`): barra de 48 px com breadcrumb *Casos / escopo* (ou */ caso*, expandido), busca e relógio; a volta ao case study fica na lateral logo abaixo de Casos, no mesmo tamanho (decisão do Léo, pela importância na apresentação): seta para a esquerda (ArrowLeft) + "Racional do projeto", com "Voltar ao Racional do projeto" no nome acessível e na dica, e volta ao case study no ponto de onde se veio; abaixo, o título Casos com a contagem à direita, o seletor segmentado (Inbox · Timeline · Kanban), a linha Síntese + "No turno:" (global) e, depois de um separador, a faixa de escopos (`ScopeFilters`). A escolha da visualização fica em `session.perspective`; o escopo, no endereço.
- **Superfície do caso** (`CaseDetails.tsx` → `CasePanel`, handoff visual de 05/12): a mesma anatomia em qualquer caso, visualização e tamanho; variações vêm dos dados, da natureza e do estado, nunca do identificador do hóspede.
  - **Drawer e expandido.** Drawer não modal de 574 px (`border-l`, sem sombra), irmão da área de trabalho: a lista continua à vista e utilizável. "Expandir" (`?expandido=1`) usa a área inteira com a mesma árvore de componentes (a visualização fica montada e escondida; recolher volta ao mesmo ponto). Caso e aba ficam na URL (`?caso=`, `?aba=`); fechar devolve o foco a quem abriu. Esc fecha, exceto dentro de um campo de texto ou de um popover. Os endereços antigos (`/aurelia/casos/:id`, `/aurelia/casos/hartley/mensagem`) abrem a superfície expandida.
  - **Ordem fixa:** status e tipo em ícone + texto, como na Inbox (`CaseKind`: só o `StatusLabel`; o tipo do caso não aparece no cabeçalho, porque "Serviço indisponível" ao lado do status lia como estado do caso (10/12); Segurança em `destructive` com ShieldAlert enquanto aberto; sem badges) com Expandir/Fechar → título (`text-2xl`) e linha da estadia → três propriedades (`KeyFacts`: *Responsável*, *Agir até* com traço e "Nenhuma ação sua" quando não há, e a data do serviço com o nome do caso via `whenLabel`; concluído: *Fechado por*, *Concluído em*) → **aviso persistente** (`CaseNotice`: segurança + dependência, caso assumido, ou dependência crítica; uma linha com palavras) → abas em linha (gap 20 px) → **rodapé** (`footer.tsx`), só quando há uma ação.
  - **Primeira aba** pelo estado ao abrir: Intervenção quando precisa de você; Contexto nos demais. Depois disso ela não muda sozinha, mesmo que o estado mude.
  - **Rodapé** (`CaseFooter`): fixo abaixo do que rola. À esquerda, **Para · destinatário · canal** quando a ação já tem destino definido (Hartley: James Hartley · E-mail; Nakamura: Chef Marco Esposito · Interno; Okafor: Chidi & Ada Okafor · App do hotel, ou Recepção · Interno no €190), nunca um destinatário que dependa de escolha ainda não feita; senão, a situação (`role=status`: próxima ação, aguardando quem, fila de envio, revisão). À direita, uma única ação nomeada pelo resultado (Revisar mensagem, Enviar para James Hartley, Encaminhar ao chef, Pedir à recepção, Confirmar a mesa com o protocolo, Cancelar envio, Assumir caso / Devolver à Aurelia). Pendências viram "Ir para a nota / Ir para a pendência" no lugar da ação. Sem atalho para a escolha: "Ver alternativas ↓" saiu (10/12), porque as opções já ficam na primeira dobra da Intervenção. A barra ocupa a superfície inteira, mas o conteúdo dela segue a coluna do caso (no expandido, a mesma de 1020 px): a ação termina na borda do editor. Cancelar envio recebe o foco e ignora o segundo clique de um duplo clique em Enviar. Casos sem ação simulada não ganham botão artificial. Casos passivos e concluídos, e as etapas só informativas (Nakamura aguardando o chef; Okafor com a recepção, aguardando ou concluído), não têm rodapé: ele só repetiria o cabeçalho e o Contexto. No Hartley enviado, só a aba Comunicação tem rodapé, com *Ver atividades* (a próxima aba); nas outras, nenhum (11/12; Assumir caso saiu em 10/12).
  - **Contexto:** em casos que não precisam de você, abre com *Situação atual* (ou *Resultado*): uma linha operacional (o próximo passo concreto, ou o resultado), com ícone e a última atividade abaixo; depois, numa seção própria com título *Acompanhamento* (11/12), só o que acrescenta: dependência que o cabeçalho ainda não nomeia, próximo passo da Aurelia, quando volta para você (sem a condição genérica "só se houver algo para decidir"); nunca a mesma hora ou ação duas vezes, e o histórico completo fica em Atividades; no Hartley aguardando, também *Quando volta para você* e *Em andamento* (`HartleyFollowUp`). Depois os grupos fixos, só os pertinentes: Contexto do hóspede (estadia primeiro), Informações do serviço, Restrições e políticas (com *Limites de autonomia da Aurelia*), Dependências. Os outros pedidos do mesmo hóspede não se repetem aqui: a Timeline os reúne na estadia. Cada propriedade traz fonte; preferência e previsão são marcadas; simulado com frasco tracejado.
  - **Atividades:** ator (Aurelia · IA, Você · Concierge, Hóspede, Externo), evento, horário à direita, resultado quando importa ("→ Sem resposta"). Só o que aconteceu no cenário ou na sessão. Um trilho contínuo liga os avatares: cada entrada desenha o trecho até a próxima, e a última não desenha nenhum.
  - **Tipo de decisão (10/12):** o bloco de decisão (`Decision kind`) é uma propriedade do sistema, não texto do caso. `options` = **Opções** com `Split` (ela escolhe entre alternativas para o hóspede: Hartley, Okafor); `routing` = **Encaminhamento** com `Forward` (ela decide quem leva o caso adiante: Nakamura). Ícone `size-4` em `text-muted-foreground`, nunca violeta: forma par com o símbolo da Aurelia no Pedido (o que a Aurelia entendeu → o que você decide). Caso novo escolhe um dos tipos; tipo novo entra aqui antes de entrar na tela.
  - **Intervenção, passo aberto (10/12):** Hartley, Nakamura e Okafor seguem Pedido → bloco de decisão. O que era *Problema identificado* entra no Pedido, sem repetir o resumo: no Okafor, o próprio resumo diz a consequência ("espera 2 h"), sem gráfico nem conta para a concierge fazer (o `TimeConflict` volta nos passos seguintes); na Nakamura, uma linha com o status do protocolo e o dado simulado. *Problema identificado* só volta nos passos seguintes, com o status atualizado.
  - **Intervenção** (`interventions.tsx`, `Case.tsx`): abre com *Aurelia sugere* (rótulo íris com o símbolo da Aurelia e texto corrido, sem container: o problema e "Sugiro…", só a leitura do passo atual; nada do que já está nas alternativas) e segue em blocos com o mesmo nome para o mesmo papel: Problema identificado, Contexto adicional (vazio: uma linha com UserRound, rótulo e "Adicionar"; ao adicionar, campo e "Usar no caso"; usado: texto, autoria, "Salvar também no perfil", o que muda na recomendação, Mencionar × Guardar como surpresa, Remover com Desfazer), a decisão (`Decision`: pergunta `text-base` + descrição) com as **alternativas** (`Alternatives`: um card por opção, evidência e escolha juntas, `RadioGroup` + `FieldLabel`/`Field`; partes na mesma ordem e só quando existem: controle, título, "Sugerida" em íris, valor `text-xl` à direita, prós ✓ e limitações ✗ numa linha, e abaixo de um fio as condições com ícone em 12/400 (um passo abaixo dos prós e limitações, para não competir com o que é primordial; autorização em âmbar sem peso extra) (o que a opção exige fica numa zona própria, separada do que ela é) (Lock âmbar para autorização, MessageCircle para confirmação do hóspede, Hourglass para prazo, Building2 para interno), informação complementar; borda discreta, selecionado em `primary`; nunca pré-selecionado; uma ação única = o mesmo card sem controle; `dense` na revisão: só título, valor e sugestão), Restrições e autorizações (`Guarded`: bloqueado com o motivo), Próxima ação, Resultado (`Outcome`). `TimeConflict` desenha o conflito temporal (e o cenário proposto tracejado, "Proposta · não confirmada").
  - **Comunicação** (`communication.tsx`, `Message.tsx`): conversas, o hóspede primeiro. A solicitação original abre a conversa do hóspede (também nos serviços do mesmo pedido e quando veio por formulário); no Hartley, os trechos usados pela Aurelia ficam em destaque. Não há outro lugar do caso que repita o pedido (09/12). No Hartley, a revisão: Opção selecionada (o mesmo `HartleyIntent` da Intervenção, em cards `dense`, e o mesmo Mencionar × Surpresa) e a mensagem (De / Para / Assunto, parágrafos editáveis); lado a lado no expandido (0,82 : 1,18), empilhados no drawer. Antes de escolher qual opção abre a mensagem, a mensagem não aparece; escolhido, ele volta como registro (`HartleyRecord`, com Alterar). Sem botão "Ver pedido" (10/12): a solicitação do hóspede está no Histórico da própria aba. Durante a revisão, as mensagens anteriores ficam recolhidas (`MessageItem collapsed`: remetente, hora e prévia; o corpo completo ao abrir), avatar de 24 px e 24 px entre mensagens. Mensagem enviada é registro, sem aparência de editor, com o corpo congelado no envio. Envio só pela concierge, no rodapé. Só a Aurelia escreve ao hóspede (20/12): fora da resposta do caso, uma linha no fim da conversa do hóspede (*O que você quer dizer ao hóspede?*, com a marca da Aurelia) recebe o pedido em português; a Aurelia devolve o rascunho em inglês no mesmo quadro de toda resposta (`Composer`, Rascunho da Aurelia, *Refazer pedido* e *Descartar*), e ele sai pelo rodapé com a mesma janela de envio. A linha não aparece enquanto a resposta do próprio caso está pendente (Precisa de você, revisão, fila) nem onde uma regra segura toda mensagem (Nakamura). Uma caixa por vez.
  - **Ausências** (`EmptyState`): nenhuma informação registrada · nenhuma ação necessária · aguardando resposta · não simulado nesta demonstração. Nunca uma superfície vazia sem explicação.
- **Síntese** (antigo Briefing): popover calculado dos casos e da sessão. Uma frase, o que mudou desde o início do turno, números que levam ao Kanban. Não reconta casos e não responde perguntas livres. `/aurelia/briefing` abre a síntese sobre a visualização preferida.
- **Responsável e estado são independentes.** Assumir um caso muda só o responsável (Você) e pausa as ações autônomas da Aurelia (“Aurelia pausada” no estado, nos detalhes, no Kanban e na Timeline); devolver restaura. A propriedade Dependência pode trazer uma linha de detalhe (ex.: protocolo de segurança pendente).
- **Uma referência de tempo.** O relógio da sessão (`simNow`/`useNow` em `session.tsx`) alimenta o relógio do cabeçalho, os prazos relativos, a urgência e o “agora” da Timeline.
- **Simulado é marcado.** Respostas do chef, da recepção e dos hóspedes nos casos Nakamura e Okafor só acontecem por um botão tracejado com frasco (`Simulate`) e ficam marcadas "dado simulado" no histórico e no contexto.

| Superfície | Ordem na tela |
|---|---|
| Inbox | ordenação (Prioridade · Prazo de ação) e Filtros (DropdownMenu) à direita, na mesma linha da faixa de escopos (20/12) → tabela contínua; ver Table. Na ordenação padrão vale o `rank` do modelo, sem grupos visuais. Filtros complementares estreitam o escopo e mostram "N de M neste escopo"; nunca mudam as contagens dos escopos nem os indicadores do turno. Não há "mais recentes": o modelo não registra o recebimento de todos os casos. |
| Kanban | uma linha "Sem arrastar" → quatro colunas em fundo `muted` com rótulo curto (Precisa de você, Com a Aurelia, Aguardando, Concluído; o nome completo no `title`), contagem e o que significam; rolagem horizontal local quando o drawer está aberto → cartões: tipo (Segurança como badge), título, hóspede, responsável; rodapé com nota e prazo só quando precisa de você. Concluídos compactos. Num escopo, sem moldura nem cabeçalho de coluna (o título da página já diz o estado): cartões em três colunas e a descrição do estado na linha "Sem arrastar". |
| Timeline | filtro de estadias + legenda → grade (hóspede, 8 dias, linha do agora; estadias ligadas logo abaixo) → marcadores abrem os Detalhes. Estadias e marcadores sem contorno: só o preenchimento (estadia em `muted`, marcador na cor do estado, aguardando em branco com `shadow-xs`). |
| Superfície do caso | status · tipo (ícone + texto) + Expandir/Fechar → título e estadia → Responsável · Agir até · data do serviço → aviso persistente → abas em linha (Intervenção, Comunicação, Atividades, Contexto) → conteúdo que rola → rodapé (Para · destinatário · canal, ou a situação · ação única). Drawer de 574 px ou expandido, mesma árvore. |
| Revisão (Hartley, Comunicação) | Opção selecionada (causa, à esquerda/acima) → mensagem (De, Para, Assunto, parágrafos) → rodapé com Enviar, descrevendo o conteúdo que sai. |
| Acompanhamento (Hartley aguardando) | Uma timeline só, em **Atividades** (10/12): o histórico em ordem (mais antigo em cima) e, depois dele, o que falta até fechar o caso (Resposta dos Hartley, atual, com anel → Aceite e reserva → Confirmação aos Hartley), trilho tracejado no trecho por vir, cada passo com o que acontece e, em âmbar com CornerDownLeft, quando volta para você. O Contexto volta a ter só a Situação atual (com Volta para você). Sem Assumir/Devolver; rodapé só na Comunicação, com *Ver atividades* (11/12). |

Barras de ação nunca ficam por cima do conteúdo: o rodapé do caso fica fora da área que rola, em todas as abas.

## 6. Interação

- Estados nativos do shadcn em todos os controles: hover, `focus-visible` (anel `--ring` neutro de 3 px, como no shadcn), selecionado (`data-state=checked/active`), desabilitado, inválido (`aria-invalid`).
- Prevenção: nota digitada e não usada é avisada no caso, na mensagem e bloqueia o envio; edição feita na versão com aniversário bloqueia o envio quando a surpresa é escolhida, até usar o texto da Aurelia ou manter a edição; edição anterior a uma mudança de abordagem é avisada no parágrafo.
- Recuperação: remover a nota tem Desfazer no lugar e não muda a abordagem escolhida; salvar no perfil tem Desfazer; envio tem 4 s para cancelar e volta à mensagem com tudo como estava.
- Continuidade: estado em `sessionStorage` (`src/session.tsx`), endereço só diz onde se está (visualização, caso aberto, aba e filtro também na URL); trocar de visualização mantém o caso e a aba abertos e não altera nada; Recentes guarda os últimos casos abertos; Voltar do navegador nunca reabre o envio; a lateral e o breadcrumb levam de volta à visualização e ao caso no estado em que ficaram.
- Avisos de mudança (11/12, `src/product/notices.tsx`): algo mudou num caso enquanto a concierge estava em outro. Três camadas, cada uma com um sentido, para a urgência nunca ser só cor. **Não lido**: o caso que mudou desde a última abertura ganha um ponto (verde da marca; vermelho se for de segurança) e o título em negrito na Inbox e no Kanban, e a contagem vai para Casos na lateral (ponto no ícone recolhida, número aberta); abrir o caso limpa. **Aviso** (Sonner, `toast.custom` com o `Notice`): quando a mudança devolve o caso para ela, um aviso diz o que aconteceu, com *Abrir caso* (no próprio caso, *Ver resposta*); some em 8 s. Aviso e conclusão em verde escuro da marca (`bg-primary`, texto claro, botão claro), separados da lista clara. **Aviso urgente**: só segurança (ou prazo a ponto de vencer), claro, com contorno e ícone em `destructive`, rótulo *Segurança* (o contraste com os avisos escuros é o sinal); fica até ela abrir ou dispensar. Os avisos ficam embaixo à esquerda, sobre a lista: nunca sobre o caso em que ela trabalha nem sobre a ação do rodapé. Abrir o caso por qualquer caminho dispensa o aviso dele. Na demonstração: os Hartley respondem 4,5 s depois que a mensagem sai, onde quer que ela esteja (escolhem o Privativo e autorizam €1.400 por escrito; no próprio caso o aviso leva a *Ver resposta*, na Comunicação, e não marca não lido; a resposta entra na vista com a rolagem descendo até ela e uma sombra temporária no balão; ela confirma no rodapé, o caso fecha, um aviso de conclusão (*Privativo reservado*, sem ação; ícones dos avisos escuros no mesmo laranja) confirma e o rodapé vira *Ver atividades*, onde as entradas novas da timeline chegam uma a uma); o chef manda o protocolo da Nakamura 8 s depois do encaminhamento, se ela estiver fora do caso. As duas respostas também têm *Simular resposta* dentro do caso.
- Movimento: troca de visualização com fade + deslocamento de 4 px (200 ms) só no corpo, o cabeçalho fica parado; o drawer do caso abre ao lado (sem sobrepor a lista); accordion abre com altura animada; reordenação dos parágrafos com `motion` (posição, 300 ms); tudo respeita `prefers-reduced-motion`. Sem toasts.

## 7. Conteúdo

Um nome por coisa (feedback de 09/12): a pergunta da decisão aparece só na Intervenção; na Comunicação o mesmo bloco se chama *Opção selecionada* (par de *Opções*, 10/12), e o editor, *Mensagem*. *Revisar mensagem* é só o botão do rodapé. Ícone só onde carrega estado ou condição. Linha de apoio que repete o que o componente já diz sai.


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

*Abrir a Aurelia* leva a `/aurelia?caso=hartley` (`ENTRY` em `Site.tsx`): quem vem do case encontra o caso do briefing aberto ao lado da Inbox.

O corpo das páginas não tem CTA (10/12, escolha do Léo: mais editorial e silencioso). A navegação mora só no cabeçalho (seções 1–4 e *Abrir a Aurelia*) e no rodapé *A seguir*.

As páginas `/`, `/explore`, `/decide` e `/fundamentos` usam a mesma fundação do produto: componentes de `src/components/ui`, tokens de `src/index.css`, Inter, Lucide. A composição é narrativa e muda com o argumento de cada seção. Onde mexer em cada peça: [CASE_STUDY.md](CASE_STUDY.md).

- Moldura comum em `src/pages/Site.tsx`: `SiteFrame`, `Lead`, `Shot` (recorte real, sem marcadores numerados).
- **Camada de explicação** (`src/pages/case/`): substitui os marcadores numerados. `Annotated` destaca uma região do recorte real com contorno violeta tracejado (`--annotation-line`) e põe a nota ao lado ou abaixo dela; `Motion` (`RiskDemo`, `ApproachDemo`) mostra causa e efeito numa réplica estática da Inbox (`CasesDemo`): uma região por vez, o resto atenuado só quando a comparação pede, transições curtas. Toca uma vez ao entrar na tela (uma demonstração por vez na página) e termina na composição estática; com `prefers-reduced-motion`, só a composição final. Nenhum controle exigido do leitor além de "Rever".
- Distinção tipográfica: a interface aparece como recorte ou réplica; o comentário de design, como `Note` (superfície violeta clara `--annotation`, texto corrido). Termos de interação humano–IA (`Term`) são legenda de um argumento em português, nunca título.
- Títulos dizem uma ideia completa, compreensível sem contexto anterior.
- Os três conceitos originais aparecem como wireframes neutros (`public/concepts/wireframe-*.svg`).
- `/laboratorio` é referência interna (fora da navegação), feita das mesmas peças.

## 10. Anatomia da Aurelia

Peça isométrica única (`src/components/anatomy/`), só em Decidir: três perspectivas, um caso, o ciclo entre a concierge (forest, metade da frente do anel) e a Aurelia (íris tracejada, metade de trás). Seis momentos, toca uma vez ao entrar na tela, para na composição completa; com `prefers-reduced-motion` não anima. A linguagem isométrica não se repete em outras páginas.
- Cabeçalho do caso (11/12): o estado vai em chip preenchido suave (`StateBadge`, variantes `warning`/`success`/`ai`/`outline` do Badge) e Segurança em `SafetyBadge`. Decisão do Léo (11/12): o mesmo chip em todo lugar, também na coluna Status da Inbox e no Kanban (`StatusLabel` = Badge; espera em `outline` com texto muted). No Contexto, o cartão do estado se chama *Situação* (Status é a coluna das listas). Nas Atividades, entradas que são mensagens levam à mensagem na Comunicação, destacada por um instante (qualquer caso: a entrada mais antiga com o mesmo remetente e horário de uma mensagem vira link). Hartley (11/12): Confirmar o Privativo reserva e faz a Aurelia escrever a confirmação; a Comunicação abre com o rascunho (editável por parágrafo, como a primeira mensagem) e o rodapé vira Enviar confirmação (fora dela, Revisar confirmação), com a mesma janela de envio cancelável; o caso só fecha quando ela sai. Mensagens não levam chip simulado (só "Nova" enquanto esperam por ela). Todo caso que fecha ao vivo (Hartley, Nakamura, Okafor) mostra o aviso de conclusão em verde, volta ao topo e deixa só "Ver atividades" no rodapé, fora de Atividades e Contexto.
