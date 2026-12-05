// Fundamentação: cada momento com a sua regra, demonstrada sobre o produto. Recortes reais (public/case/*.webp) com
// anotações ao lado da região que explicam; dois trechos vivos com movimento curto, onde a relação é de causa e
// efeito (risco × urgência; abordagem → mensagem). Depois, a autonomia, os riscos aceitos e os limites do protótipo.
// Cada momento abre no produto pela porta de cena, que nunca substitui trabalho em andamento sem perguntar.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { Lead, PageIntro, Shot, SiteFrame } from './Site';
import { Annotated, Term } from './case/Annotated';
import { Autonomy } from './case/Autonomy';
import { ApproachDemo, RiskDemo } from './case/Motion';

const IMG = '/case/';

const INDEX: [string, string, string][] = [
  ['entender', 'Entender', 'A Inbox prioriza o que exige julgamento, na ordem de risco e prazo'],
  ['intervir', 'Intervir', 'A concierge define a abordagem; o hóspede escolhe a alternativa'],
  ['continuar', 'Continuar', 'Após o envio, a Aurelia assume o caso, com condições de retorno definidas'],
];

function Moment({ n, id, name, rule, term, open, children }: { n: number; id: string; name: string; rule: string; term: string; open: [string, string][]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="grid scroll-mt-20 gap-14">
      <div className="flex items-end justify-between gap-8 border-t pt-8">
        <div className="grid gap-3">
          <Lead id={`h-${id}`} kicker={`${n} · ${name}`} title={rule} />
          <Term>{term}</Term>
        </div>
        <div className="flex shrink-0 gap-2">
          {open.map(([label, scene]) => <Button key={scene} variant="outline" size="sm" asChild><Link to={`/aurelia?cena=${scene}`}>{label}<ArrowRight /></Link></Button>)}
        </div>
      </div>
      {children}
    </section>
  );
}

// Um argumento: título conceitual curto, uma evidência em uma linha e, quando ajuda, o termo da área.
function Claim({ title, children, term, className }: { title: string; children?: ReactNode; term?: string; className?: string }) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <h3 className="text-xl font-semibold tracking-tight text-balance">{title}</h3>
      {children && <div className="text-pretty text-muted-foreground">{children}</div>}
      {term && <Term className="mt-1">{term}</Term>}
    </div>
  );
}

const RISKS: [string, string][] = [
  ['Aprovação automática.', 'A fila mostra primeiro o que exige julgamento, e o Enviar descreve o que sai. Reduz o risco, não o elimina.'],
  ['Prazos calculados pela Aurelia.', `A priorização depende deles. Cada prazo mostra a origem; a janela de ${GUEST_REPLY_WINDOW_H} h para resposta do hóspede é hipótese.`],
  ['Atenção dividida entre visualizações.', 'A Inbox é o padrão, e as três abrem os mesmos detalhes do caso.'],
];
const LIMITS = [
  'Apenas o caso Hartley é navegável de ponta a ponta. Nakamura e Okafor usam o mesmo modelo, com eventos simulados e sinalizados.',
  'A síntese não aceita perguntas livres, e a busca é por palavras. Nenhuma mensagem é enviada de fato.',
  'Hotel, hóspedes e fornecedores são fictícios. Sem teste com concierges.',
];

export default function Fundamentos() {
  return (
    <SiteFrame title="Fundamentação" next={{ to: '/aurelia', label: 'Abrir a Aurelia' }}>
      <section aria-labelledby="fund" className="grid gap-8">
        <PageIntro title={<span id="fund">Três momentos, cada um com uma regra visível na interface</span>} />
        <nav aria-label="Momentos" className="grid grid-cols-3 gap-4">
          {INDEX.map(([id, name, rule], i) => (
            <a key={id} href={`#${id}`} className="group grid content-start gap-1 rounded-xl border bg-card p-5 shadow-sm transition-colors outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className="text-sm font-medium text-primary">{i + 1} · {name}</span>
              <span className="text-pretty">{rule}</span>
            </a>
          ))}
        </nav>
      </section>

      <Moment n={1} id="entender" name="Entender" rule={INDEX[0][2]} term="Exception-based management" open={[['Abrir o turno', 'turno']]}>
        <div className="grid gap-6">
          <Claim title="Risco e urgência são sinais distintos">
            A Inbox apresenta primeiro as exceções. O trabalho em andamento e os casos concluídos continuam na mesma lista, abaixo.
          </Claim>
          <RiskDemo />
        </div>

        <div className="grid gap-6">
          <Claim title="Prazo para agir não é a data da experiência" />
          <Annotated src={`${IMG}entender-timeline.webp`} w={1128} h={285}
            alt="Timeline: na linha dos Hartley, o prazo para agir na terça e o barco no domingo."
            marks={[
              { x: 27.9, y: 77, w: 9.5, h: 8.5, kicker: 'Prazo para agir', note: `Ter 18:00. A pré-reserva vence qui 18:00, e o hóspede precisa de cerca de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese).` },
              { x: 77, y: 86.5, w: 13, h: 11, kicker: 'Experiência', note: 'Dom 19:00. Por isso a mensagem precisa sair hoje.' },
            ]} />
        </div>

        <div className="grid grid-cols-[minmax(0,5fr)_32px_minmax(0,7fr)] items-center gap-6">
          <div className="grid gap-5">
            <Claim title="Três visualizações, os mesmos detalhes" term="Progressive disclosure">
              A linha resume; o painel lateral detalha, sem bloquear a lista.
            </Claim>
            {[['Inbox', 'entender-mesmo-caso-inbox.webp', 1126, 67], ['Timeline', 'entender-mesmo-caso-timeline.webp', 1128, 64], ['Kanban', 'entender-mesmo-caso-kanban.webp', 266, 157]].map(([v, f, w, h]) => (
              <div key={v} className="grid gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">{v}</span>
                <Shot src={IMG + f} w={w as number} h={h as number} alt={`O caso dos Hartley na ${v}.`} className={v === 'Kanban' ? 'max-w-[266px]' : undefined} />
              </div>
            ))}
          </div>
          <ArrowRight className="size-5 justify-self-center text-muted-foreground" aria-hidden />
          <Annotated src={`${IMG}entender-mesmo-caso-detalhes.webp`} w={560} h={486} place="right"
            alt="Detalhes do caso Hartley: propriedades fixas, síntese da Aurelia e as quatro abas."
            marks={[
              { x: 4.5, y: 25.7, w: 91, h: 21, note: 'Prazo, data solicitada, responsável e dependência, sempre nas mesmas posições.' },
              { x: 4.5, y: 48.5, w: 91, h: 38.5, note: 'Síntese em partes: situação, recomendação e quando decide uma pessoa.' },
              { x: 4.5, y: 89.5, w: 91, h: 8, note: 'As mesmas quatro abas, de qualquer visualização.' },
            ]} />
        </div>
      </Moment>

      <Moment n={2} id="intervir" name="Intervir" rule={INDEX[1][2]} term="Mixed-initiative interaction"
        open={[['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']]}>
        <div className="grid gap-6">
          <Claim title="Cada alternativa viola uma condição e exige um consentimento diferente">
            Nenhuma alternativa é selecionável pela concierge: a escolha é do hóspede.
          </Claim>
          <Annotated src={`${IMG}intervir-alternativas.webp`} w={824} h={379} place="right" className="max-w-4xl"
            alt="Alternativas A e B lidas contra as condições do pedido, e o que cada uma exige para reservar."
            marks={[
              { x: 30.5, y: 44, w: 48.5, h: 18, kicker: 'Condição violada', note: 'A deixa de ser privativa. B excede a preferência em €400.' },
              { x: 30.5, y: 79, w: 56, h: 18, kicker: 'Consentimento', note: 'A: confirmação simples. B: autorização por escrito dos €1.400.' },
            ]} />
        </div>

        <div className="grid gap-6">
          <Claim title="O contexto da concierge altera a sugestão da Aurelia">
            A nota sobre o aniversário vira um motivo explícito, com a fonte indicada.
          </Claim>
          <Annotated src={`${IMG}intervir-nota-e-sugestao.webp`} w={824} h={350} className="max-w-4xl"
            alt="A nota do aniversário salva no caso e a sugestão da Aurelia, que passa a citar a nota como motivo."
            marks={[{ x: 65.5, y: 38.5, w: 29.5, h: 19, kicker: 'Fonte do motivo', note: 'Pedido do hóspede e nota da Sofia, cada um identificado.' }]} />
        </div>

        <div className="grid gap-6">
          <Claim title="A abordagem é definida antes do texto">
            Cada escolha reescreve o rascunho. O trecho alterado pela Aurelia fica marcado, e a edição da concierge nunca é sobrescrita.
          </Claim>
          <ApproachDemo />
        </div>

        <div className="grid gap-8 rounded-2xl bg-muted/50 p-10">
          <Claim title="Nenhum envio com divergência aberta" term="Error prevention" className="max-w-2xl">
            Uma nota não utilizada, ou um parágrafo editado antes de uma nova abordagem, gera uma pendência. Enviar fica indisponível, informa o motivo e leva até ela.
          </Claim>
          <div className="grid grid-cols-[336px_minmax(0,1fr)] items-end gap-8">
            <Shot src={`${IMG}intervir-pendencia-nota.webp`} w={336} h={160} alt="Aviso: nota ainda não usada, com Usar a nota e Descartar." />
            <Shot src={`${IMG}intervir-pendencia-enviar.webp`} w={794} h={61} alt="Barra de envio: Enviar indisponível e Ir para a pendência." />
          </div>
        </div>
      </Moment>

      <Moment n={3} id="continuar" name="Continuar" rule={INDEX[2][2]} term="Human oversight"
        open={[['Abrir o caso depois do envio', 'enviado']]}>
        <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-start gap-12">
          <Claim title="Transferência de responsabilidade, reversível por 10 s" term="Error recovery">
            <ol className="grid gap-3 text-foreground">
              <li>Enviar abre uma janela de 10 s para cancelar, visível em qualquer visualização.</li>
              <li>Depois, o caso passa à Aurelia: “Agir até” dá lugar a “Volta para você”.</li>
              <li>“Assumir este caso” interrompe a atuação da Aurelia; ela passa apenas a preparar rascunhos.</li>
            </ol>
          </Claim>
          <div className="grid gap-3">
            <Shot src={`${IMG}continuar-janela-de-envio.webp`} w={824} h={96} alt="Aguardando envio, sai em 10 s, com Cancelar envio." />
            <ArrowDown className="size-4 justify-self-center text-muted-foreground" aria-hidden />
            <Shot src={`${IMG}continuar-enviado.webp`} w={828} h={221} alt="O caso depois do envio: Assumir este caso, volta para você quando responderem, e a confirmação do envio." />
          </div>
        </div>

        <div className="grid gap-6">
          <Claim title="Retorno em quatro condições definidas">
            Nem todo retorno é uma decisão nova.
          </Claim>
          <Annotated src={`${IMG}continuar-retorno.webp`} w={824} h={425} place="right" className="max-w-4xl"
            alt="Quando volta para você: as quatro condições, com Revisar e enviar ou Decidir."
            marks={[
              { x: 47.8, y: 31.2, w: 16, h: 29.5, kicker: 'Revisar e enviar', note: 'A Aurelia prepara; a concierge confere e envia.' },
              { x: 47.8, y: 63.5, w: 9.5, h: 25, kicker: 'Decidir', note: 'Escolha nova, como trocar tratamento ou lugar. Destacada em âmbar.' },
            ]} />
        </div>

        <div className="grid gap-8">
          <Claim title="Autonomia proporcional ao risco" term="Graduated autonomy · Human-in-the-loop">
            O risco, a reversibilidade e as autorizações determinam quem pode agir. Uma ação bloqueada espera uma autorização; uma ação proibida não depende de nenhuma.
          </Claim>
          <Autonomy />
        </div>
      </Moment>

      <section aria-label="Riscos e limites" className="grid grid-cols-2 gap-12 border-t pt-10">
        <div className="grid content-start gap-4">
          <h2 className="text-lg font-semibold">Riscos aceitos</h2>
          <ul className="grid gap-3 text-sm">{RISKS.map(([t, b]) => <li key={t} className="text-pretty"><span className="font-medium">{t}</span> <span className="text-muted-foreground">{b}</span></li>)}</ul>
        </div>
        <div className="grid content-start gap-4">
          <h2 className="text-lg font-semibold">Limites do protótipo</h2>
          <ul className="grid gap-3 text-sm text-muted-foreground">{LIMITS.map((t) => <li key={t} className="text-pretty">{t}</li>)}</ul>
        </div>
      </section>
    </SiteFrame>
  );
}
