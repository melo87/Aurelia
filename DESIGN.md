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

Base **Stone** oficial do shadcn, em oklch, sem alteração nos neutros. Fora dela, só quatro decisões da Aurelia: forest (identidade e ação principal), íris (Aurelia), cores de estado operacional e ajustes de contraste. Superfícies, tons, bordas e sombras têm função: separar regiões, agrupar, indicar estado. Nada de valor arbitrário fora da escala do Tailwind.

### Neutros (Stone, intactos)

| Token | Valor | Uso |
|---|---|---|
| `--background` / `--card` / `--popover` | `oklch(1 0 0)` | superfície de trabalho |
| `--foreground` | `oklch(0.147 0.004 49.25)` | texto principal |
| `--muted-foreground` | `oklch(0.553 0.013 58.071)` | propriedades, texto secundário |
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
| `--destructive` | `oklch(0.5 0.182 29.5)` | escurecido para 6:1 em texto |
| `--annotation` / `-foreground` | `oklch(0.216 0.006 56.043)` / branco | tinta das anotações de design no case study; nunca no produto |

### Estado

Um sentido por cor, igual em todas as superfícies. A cor nunca é o único sinal: sempre ícone e palavra. A maior parte da interface é neutra. `--x-muted` é a própria cor a 10% sobre o fundo (`color-mix`), não um valor solto.

| Token | Valor | Sentido | Onde aparece |
|---|---|---|---|
| `--success` | `oklch(0.513 0.115 156.8)` | feito ou confirmado | serviço confirmado, condição atendida, Concluídos |
| `--warning` | `oklch(0.531 0.119 65.1)` (âmbar) | atenção: condição quebrada, prazo < 3 h, autorização por escrito | Precisa de você, X na comparação, pendências |
| `--destructive` | ver acima | risco: segurança do hóspede, erro, ação destrutiva | badge Segurança, Recomeçar |
| `--ai` | `oklch(0.483 0.171 286.2)` (íris) | atuação da Aurelia, sempre com a faísca e o nome | avatar, sugestão, síntese, Com a Aurelia |

Texto sobre branco acima de 4,5:1 em todas as cores de estado; contorno de controle 3:1. `--border` é só decorativo: nunca é o único limite de um controle.

## 3. Tipografia e espaço

| Papel | Classe | Exemplo |
|---|---|---|
| Título de página | `text-2xl font-semibold tracking-tight` | Turno da manhã, Barco ao pôr do sol no domingo |
| Título de cartão | `CardTitle` (16/600) | Alternativas, Sugestão da Aurelia |
| Título de seção | `text-sm font-semibold` | Como apresentar |
| Corpo e tabela | `text-sm` (14) | células, descrições |
| Meta e cabeçalho de painel | `text-xs` (12), `text-muted-foreground` | prazos relativos, "Perfil" |
| Números | `tabular-nums` | €1.400, 18:00 |
| Mensagem ao hóspede | `text-sm leading-relaxed`, `lang="en"` | corpo do e-mail |
| Título do case study | `text-4xl font-semibold tracking-tight` | A Aurelia opera. A concierge julga. |
| Abertura do case study | `text-lg text-muted-foreground` | parágrafo de abertura |
| Título de seção do case study | `text-2xl font-semibold tracking-tight` | Prazo para agir não é a data da experiência |
| Anotação de design | `Note`: `text-sm` sobre `--annotation` | "Ter 18:00. A pré-reserva vence qui 18:00." |
| Termo técnico | `Term`: `text-xs font-medium` sobre `muted` | Exception-based management |

Só a escala do Tailwind (`text-xs`…`text-4xl`); nada de `text-[Npx]`. Em dados, título e valor em `text-foreground` (título `font-medium`), propriedades em `text-muted-foreground`.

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
| Table | Data Table: `table-fixed`, colunas Caso 36% · Hóspede 22% · Tipo 14% · Responsável 16% · Agir até 12%; cabeçalho e linhas de grupo em `bg-muted/50` com contagem em `Badge secondary`. A linha nunca é link: o título do caso cobre a linha com `after:absolute after:inset-0` e recebe o anel de foco. Título e nome do hóspede quebram linha em vez de truncar. |
| Células do caso (`caseui.tsx`) | `GuestLine` (avatar, nome, quarto · VIP), `KindLabel` (texto; só segurança vira `SafetyBadge`), `OwnerState` (responsável como valor, estado como propriedade com ícone e cor), `Due actOnly` (prazo da concierge; `—` quando não há ação dela). Prazo para agir e data da experiência nunca dividem a mesma coluna. |
| Card | Agrupa uma pergunta e sua resposta (Alternativas, Abordagem, Quando volta para você). Cartão com tabela usa `py-0 gap-0` e cabeçalho com borda. |
| RadioGroup + Field | Escolha com consequência = cartão de rádio (`FieldLabel` > `Field` > `RadioGroupItem` + `FieldContent`): título, valor e efeito visíveis antes de escolher. |
| Tabs | Abas dos Detalhes do caso (Contexto, Atividades, Intervenção, Comunicação), variante `line`. Aba na URL (`?aba=`); a aba padrão muda com o caso (Intervenção quando há o que fazer, Contexto num concluído). |
| ToggleGroup | Troca de visualização (Inbox, Timeline, Kanban) ao lado do título, à esquerda, onde o painel nunca a cobre: `outline` nativo, `sm`, sem sobrescrever o estado ativo; leva junto escopo, caso e aba. Filtro de estadias da Timeline (`?estadias=`), mesmo padrão. |
| Accordion | O que é estável e consultável fica recolhido ("Limites de autonomia da Aurelia"); o que decide fica aberto. |
| Popover | Síntese da Aurelia (ao lado do seletor, em qualquer visualização), fonte de uma afirmação (Pedido original), O que não muda, e o selo Demonstração. Fecha com Esc. |
| Sheet | Detalhes do caso: lado direito, 560 px, **não modal** (`modal={false}`, clique fora não fecha): a visualização continua à vista e utilizável, outra linha troca o caso no mesmo painel. Fecha com X ou Esc (de qualquer foco, se não houver camada acima). Caso na URL (`?caso=`). |
| Command + Dialog | Busca (⌘K / Ctrl K, botão no cabeçalho): `Dialog` + `Command` com `shouldFilter={false}`, porque a ordem vem de `searchCases` (nome, quarto, título, natureza, serviço, termos de contexto, sinônimos simples). Cada resultado diz por que apareceu. Abre os mesmos Detalhes. Nunca chamada de semântica. |
| AlertDialog | Só para perda de trabalho (Recomeçar, ponte do case study). Ação segura com foco inicial. |
| Sidebar | Sidebar nativo, `variant="inset"`, `collapsible="icon"`. **A lateral escolhe o conjunto de trabalho; a visualização escolhe como vê-lo.** Grupo Casos com cinco escopos (`SCOPES`): Todos os casos, Precisa de você, Com a Aurelia, Aguardando, Concluídos, cada um com ícone Lucide e contagem viva da sessão. São filtros (`?escopo=`) sobre o mesmo modelo, não páginas: Inbox, Timeline e Kanban mostram o escopo escolhido (Kanban filtrado mostra só a coluna do estado). Recentes como navegação secundária. Rodapé: "Racional do projeto" (BookOpen) volta ao case study no ponto de onde se veio. |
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
- **Detalhes do caso** (`CaseDetails.tsx`): a mesma arquitetura de informação em qualquer caso e visualização, com variações vindas dos dados, da natureza e do estado, nunca do identificador do hóspede.
  - **Cabeçalho:** tipo e estado → título → hóspede, quarto e estadia. Quatro propriedades em posições fixas (`KeyFacts`): *Agir até* (traço e "Nenhuma ação sua" quando não há), *data solicitada* com o nome do caso (`whenLabel`: Reserva, Saída pedida, Partida, Passeio…; nunca "Experiência" para checkout ou transporte), *Responsável* e *Dependência* (resposta de alguém, pré-reserva, chegada de outra hóspede). Responsável e dependência nunca se substituem.
  - **Síntese da Aurelia** (`Brief`): situação; recomendação em caixa própria quando há decisão aberta; próximo passo da Aurelia; *Decisão humana* ou *Volta para você*. Só as partes que se aplicam: um caso simples tem uma frase.
  - **Contexto:** grupos fixos, só os pertinentes, nesta ordem: Solicitação original (`request`, como recebida), Contexto do hóspede (estadia primeiro), Informações do serviço, Restrições e políticas (com *Limites de autonomia da Aurelia*), Dependências, Casos relacionados. Cada propriedade traz fonte; preferência e previsão são marcadas; simulado com frasco tracejado.
  - **Atividades:** ator (Aurelia · IA, Você · Concierge, Hóspede, Externo), evento, horário à direita, resultado quando importa ("→ Sem resposta"). Só o que aconteceu no cenário ou na sessão.
  - **Intervenção** (`interventions.tsx`): blocos com o mesmo nome para o mesmo papel: Problema identificado, Alternativas (`Alternatives`, recomendação da IA marcada "Recomendada", nunca pré-selecionada), Sua contribuição, Restrições e autorizações (`Guarded`: bloqueado com o motivo), Próxima ação (`NextAction`), Resultado (`Outcome`). Diferenças legítimas ficam dentro dos blocos: `TimeConflict` (recurso, ocupação, preparo, próxima chegada) mostra o conflito do Okafor e serve a qualquer conflito temporal com a mesma forma. Com `proposed`, desenha um cenário proposto (barra tracejada, “(proposto)” na legenda) dentro do bloco *Cenário proposto*, com o selo “Proposta · não confirmada” e as condições pendentes, cada uma com seu próprio estado: escolher uma alternativa não muda a situação confirmada; só o evento que a confirma muda.
  - **Comunicação** (`communication.tsx`): mensagens (`Message`: canal, remetente, destinatário, direção, autoria, horário, estado, simulado) agrupadas em conversas, o hóspede primeiro, depois fornecedores e equipe. Cada conversa termina em um único estado: `Composer` (responder é possível e autorizado; rascunho da Aurelia, envio só pela concierge), aguardando resposta, resposta que depende da decisão em Intervenção, ou nada registrado.
  - **Ausências** (`EmptyState`): nenhuma informação registrada · nenhuma ação necessária · aguardando resposta · não simulado nesta demonstração. Nunca uma superfície vazia sem explicação.
  - "Abrir em página" (`/aurelia/casos/:id`) mostra o mesmo conteúdo com Intervenção e Comunicação na área principal; o Hartley tem área de trabalho própria (caso, mensagem, acompanhamento).
- **Síntese** (antigo Briefing): popover calculado dos casos e da sessão. Uma frase, o que mudou desde o início do turno, números que levam ao Kanban. Não reconta casos e não responde perguntas livres. `/aurelia/briefing` abre a síntese sobre a visualização preferida.
- **Responsável e estado são independentes.** Assumir um caso muda só o responsável (Você) e pausa as ações autônomas da Aurelia (“Aurelia pausada” no estado, nos detalhes, no Kanban e na Timeline); devolver restaura. A propriedade Dependência pode trazer uma linha de detalhe (ex.: protocolo de segurança pendente).
- **Uma referência de tempo.** O relógio da sessão (`simNow`/`useNow` em `session.tsx`) alimenta o relógio do cabeçalho, os prazos relativos, a urgência e o “agora” da Timeline.
- **Simulado é marcado.** Respostas do chef, da recepção e dos hóspedes nos casos Nakamura e Okafor só acontecem por um botão tracejado com frasco (`Simulate`) e ficam marcadas "dado simulado" no histórico e no contexto.

| Superfície | Ordem na tela |
|---|---|
| Inbox | linhas de grupo → linhas (Caso com resumo, Hóspede, Tipo, Responsável, Agir até). Estado sob o responsável só quando não é o óbvio do grupo. Num escopo, grupos vazios somem e Concluídos abre expandido. |
| Kanban | uma linha "Sem arrastar" → colunas com contagem e o que significam → cartões: tipo (Segurança como badge), título, hóspede, responsável; rodapé com nota e prazo só quando precisa de você. Concluídos compactos. Num escopo, sem moldura nem cabeçalho de coluna (o título da página já diz o estado): cartões em três colunas e a descrição do estado na linha "Sem arrastar". |
| Timeline | filtro de estadias + legenda → grade (hóspede, 8 dias, linha do agora; estadias ligadas logo abaixo) → marcadores abrem os Detalhes. |
| Detalhes do caso | tipo e estado → título → hóspede e estadia → quatro propriedades fixas → síntese em partes → abas: Contexto (grupos), Atividades (ator, evento, horário, resultado), Intervenção (blocos nomeados), Comunicação (conversas e um estado final). |
| Caso (Hartley) | título e propriedades críticas → síntese da Aurelia e Pedido original (popover); O que não muda sob demanda → Alternativas contra as condições do pedido → Como apresentar: O que você sabe (causa, à esquerda) → Sugestão da Aurelia → barra de ação abaixo da área que rola. Lateral: Contexto e Atividades, as mesmas abas do painel. |
| Mensagem | Abordagem à esquerda (rola sozinha) → e-mail à direita: cabeçalho, corpo que rola, barra de envio fixa no rodapé do cartão, descrevendo o conteúdo que sai. |
| Acompanhamento | dono e Assumir/Devolver → envio (fila com progresso e Cancelar, ou Enviada) → Quando volta para você (4 condições) → Em andamento (detalhe sob demanda). Mesmo painel do caso. |

Barras de ação nunca ficam por cima do conteúdo: ficam fora da área que rola (caso) ou no rodapé de um cartão cujo corpo rola (mensagem).

## 6. Interação

- Estados nativos do shadcn em todos os controles: hover, `focus-visible` (anel `--ring` neutro de 3 px, como no shadcn), selecionado (`data-state=checked/active`), desabilitado, inválido (`aria-invalid`).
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

As páginas `/`, `/explore`, `/decide` e `/fundamentos` usam a mesma fundação do produto: componentes de `src/components/ui`, tokens de `src/index.css`, Inter, Lucide. A composição é narrativa e muda com o argumento de cada seção. Onde mexer em cada peça: [CASE_STUDY.md](CASE_STUDY.md).

- Moldura comum em `src/pages/Site.tsx`: `SiteFrame`, `Lead`, `Shot` (recorte real, sem marcadores numerados).
- **Camada de explicação** (`src/pages/case/`): substitui os marcadores numerados. `Annotated` destaca uma região do recorte real com contorno em `--annotation` e põe a nota ao lado ou abaixo dela; `Motion` (`RiskDemo`, `ApproachDemo`) mostra causa e efeito numa réplica estática da Inbox (`CasesDemo`): uma região por vez, o resto atenuado só quando a comparação pede, transições curtas. Toca uma vez ao entrar na tela (uma demonstração por vez na página) e termina na composição estática; com `prefers-reduced-motion`, só a composição final. Nenhum controle exigido do leitor além de "Rever".
- Distinção tipográfica: a interface aparece como recorte ou réplica; o comentário de design, como `Note` (tinta `--annotation`, texto corrido). Termos de interação humano–IA (`Term`) são legenda de um argumento em português, nunca título.
- Títulos dizem uma ideia completa, compreensível sem contexto anterior.
- Os três conceitos originais aparecem como wireframes neutros (`public/concepts/wireframe-*.svg`).
- `/laboratorio` é referência interna (fora da navegação), feita das mesmas peças.

## 10. Anatomia da Aurelia

Peça isométrica única (`src/components/anatomy/`), só em Decidir: três perspectivas, um caso, o ciclo entre a concierge (forest, metade da frente do anel) e a Aurelia (íris tracejada, metade de trás). Seis momentos, toca uma vez ao entrar na tela, para na composição completa; com `prefers-reduced-motion` não anima. A linguagem isométrica não se repete em outras páginas.
