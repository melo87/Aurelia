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
          <Annotated src={`${IMG}entender-timeline.webp`} w={1166} h={293}
            alt="Timeline: na linha dos Hartley, o prazo para agir na terça e o barco no domingo."
            marks={[
              { x: 28.5, y: 77.8, w: 8.3, h: 8.2, kicker: 'Prazo para agir', note: `Ter 18:00. A pré-reserva vence qui 18:00, e o hóspede precisa de cerca de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese).` },
              { x: 76.9, y: 86, w: 12.8, h: 12.3, kicker: 'Experiência', note: 'Dom 19:00. Por isso a mensagem precisa sair hoje.' },
            ]} />
        </div>

        <div className="grid grid-cols-[minmax(0,5fr)_32px_minmax(0,7fr)] items-center gap-6">
          <div className="grid gap-5">
            <Claim title="Três visualizações, os mesmos detalhes" term="Progressive disclosure">
              A linha resume; o painel lateral detalha, sem bloquear a lista.
            </Claim>
            {[['Inbox', 'entender-mesmo-caso-inbox.webp', 1168, 69], ['Timeline', 'entender-mesmo-caso-timeline.webp', 1166, 65], ['Kanban', 'entender-mesmo-caso-kanban.webp', 277, 145]].map(([v, f, w, h]) => (
              <div key={v} className="grid gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">{v}</span>
                <Shot src={IMG + f} w={w as number} h={h as number} alt={`O caso dos Hartley na ${v}.`} className={v === 'Kanban' ? 'max-w-[277px]' : undefined} />
              </div>
            ))}
          </div>
          <ArrowRight className="size-5 justify-self-center text-muted-foreground" aria-hidden />
          <Annotated src={`${IMG}entender-mesmo-caso-detalhes.webp`} w={574} h={317}
            alt="Detalhes do caso Hartley: propriedades fixas, solicitação original e as quatro abas."
            marks={[
              { x: 3.7, y: 39.7, w: 92.9, h: 19.3, note: 'Responsável, prazo para agir e data do serviço, sempre nas mesmas posições.' },
              { x: 4, y: 61.9, w: 92.2, h: 18.3, note: 'O pedido como recebido, com os outros serviços do mesmo e-mail.' },
              { x: 4, y: 83.7, w: 92.2, h: 12.6, note: 'As mesmas quatro abas, de qualquer visualização.' },
            ]} />
        </div>
      </Moment>

      <Moment n={2} id="intervir" name="Intervir" rule={INDEX[1][2]} term="Mixed-initiative interaction"
        open={[['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']]}>
        <div className="grid gap-6">
          <Claim title="Cada alternativa viola uma condição e exige um consentimento diferente">
            Nenhuma alternativa é selecionável pela concierge: a escolha é do hóspede.
          </Claim>
          <Annotated src={`${IMG}intervir-alternativas.webp`} w={549} h={171} className="max-w-4xl"
            alt="Alternativas A e B lidas contra as condições do pedido, e o que cada uma exige para reservar."
            marks={[
              { x: 7.7, y: 44.4, w: 77.8, h: 12.9, kicker: 'Condição violada', note: 'A deixa de ser privativa. B excede a preferência em €400.' },
              { x: 4, y: 61.4, w: 92, h: 12.9, kicker: 'Consentimento', note: 'A: confirmação simples. B: autorização por escrito dos €1.400.' },
            ]} />
        </div>

        <div className="grid gap-6">
          <Claim title="O contexto da concierge altera a sugestão da Aurelia">
            A nota sobre o aniversário vira um motivo explícito, com a fonte indicada.
          </Claim>
          <Annotated src={`${IMG}intervir-nota-e-sugestao.webp`} w={549} h={489} place="right" className="max-w-4xl"
            alt="A nota do aniversário salva no caso, com autoria, e o encaminhamento sugerido pela Aurelia, que passa a citar a nota como motivo."
            marks={[{ x: 1.6, y: 25.4, w: 96.7, h: 8.6, kicker: 'Fonte do motivo', note: 'A nota da Sofia, com autoria, vira o motivo da sugestão.' }]} />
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
          <div className="grid grid-cols-2 items-end gap-8">
            <Shot src={`${IMG}intervir-pendencia-nota.webp`} w={537} h={136} alt="Aviso: nota ainda não usada, com Usar a nota e Descartar." />
            <Shot src={`${IMG}intervir-pendencia-enviar.webp`} w={573} h={84} alt="Rodapé do caso: Enviar indisponível e Ir para a pendência." />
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
              <li>“Assumir caso” interrompe a atuação da Aurelia; ela passa apenas a preparar rascunhos.</li>
            </ol>
          </Claim>
          <div className="grid gap-3">
            <Shot src={`${IMG}continuar-janela-de-envio.webp`} w={573} h={64} alt="Aguardando envio, sai em 10 s, com Cancelar envio." />
            <ArrowDown className="size-4 justify-self-center text-muted-foreground" aria-hidden />
            <Shot src={`${IMG}continuar-enviado.webp`} w={972} h={263} alt="O caso depois do envio: situação atual, próximo passo da Aurelia e quando volta para você." />
          </div>
        </div>

        <div className="grid gap-6">
          <Claim title="Retorno em quatro condições definidas">
            Nem todo retorno é uma decisão nova.
          </Claim>
          <Annotated src={`${IMG}continuar-retorno.webp`} w={968} h={259} className="max-w-4xl"
            alt="Quando volta para você: as quatro condições, com Revisar e enviar ou Decidir."
            marks={[
              { x: 19.1, y: 17.8, w: 24.8, h: 30.1, kicker: 'Revisar e enviar', note: 'A Aurelia prepara; a concierge confere e envia.' },
              { x: 23.1, y: 56.4, w: 41.8, h: 30.1, kicker: 'Decidir', note: 'Escolha nova, como trocar tratamento ou lugar. Destacada em âmbar.' },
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
