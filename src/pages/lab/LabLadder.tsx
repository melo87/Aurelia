// Limites de autonomia: a antiga "escada" reescrita para quem chega sem contexto. Cada nível tem um nome com
// significado próprio, quem age, a regra em uma frase e o que isso significa no caso escolhido. O eixo à esquerda
// diz o critério: custo de errar e dificuldade de desfazer.
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Ban, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { AureliaAvatar, GuestAvatar, SofiaAvatar } from '../../product/shared';

type CaseKey = 'hartley' | 'nakamura' | 'okafor';
const CASES: { v: CaseKey; label: string }[] = [
  { v: 'hartley', label: 'Barco dos Hartley' },
  { v: 'nakamura', label: 'Alergia dos Nakamura' },
  { v: 'okafor', label: 'Saída dos Okafor' },
];

type Level = {
  name: string; who: string; whoIcon: 'ai' | 'ai+sofia' | 'sofia' | 'guest' | 'none'; rule: string;
  tone: 'ai' | 'brand' | 'neutral' | 'never';
  ex: Record<CaseKey, string>;
};
const LEVELS: Level[] = [
  { name: 'Execução autônoma', who: 'Aurelia', whoIcon: 'ai', tone: 'ai',
    rule: 'Age sem pedir, porque dá para desfazer e não compromete gasto nem relação. Tudo fica registrado.',
    ex: {
      hartley: 'Cobra o spa a cada 3 h. Pede ao operador que estenda a pré-reserva da B, sem custo.',
      nakamura: 'Pede o protocolo de alérgenos ao restaurante e marca a reserva com alerta de alergia grave.',
      okafor: 'Encontra o conflito com a chegada da Chiara Bianchi e verifica que o 315 está livre.',
    } },
  { name: 'Supervisão humana', who: 'Aurelia prepara, a concierge revisa', whoIcon: 'ai+sofia', tone: 'ai',
    rule: 'Prepara o trabalho e sugere um caminho. Nada sai sem revisão.',
    ex: {
      hartley: 'Verifica as alternativas A e B, sugere começar pela B e escreve o rascunho.',
      nakamura: 'Escreve o pedido ao chef de cozinha. É interno e não vai à família.',
      okafor: 'Sugere a saída às 12:30, sem custo, e calcula quando o quarto fica pronto.',
    } },
  { name: 'Decisão humana', who: 'Concierge', whoIcon: 'sofia', tone: 'brand',
    rule: 'Julgamento sobre a relação com o hóspede. Só ela envia.',
    ex: {
      hartley: 'Escolhe por qual opção começar, se cita o aniversário, e envia a mensagem.',
      nakamura: 'Encaminha ao chef e confirma a mesa quando o protocolo chega por escrito.',
      okafor: 'Escolhe o que oferecer: 12:30 sem custo, 15:00 com troca de quarto, ou manter 11:00.',
    } },
  { name: 'Consentimento explícito', who: 'Hóspede', whoIcon: 'guest', tone: 'neutral',
    rule: 'Gasto acima do combinado ou mudança no pedido só com o sim de quem paga.',
    ex: {
      hartley: 'A, a €700, pede só uma resposta curta. B, a €1.400, passa €400 da preferência e pede autorização por escrito.',
      nakamura: 'Trocar a mesa ou o restaurante só com a concordância da família.',
      okafor: 'A meia diária de €190 só com o aceite dos Okafor.',
    } },
  { name: 'Ações proibidas', who: 'Ninguém, nem a concierge', whoIcon: 'none', tone: 'never',
    rule: 'Limites do hotel que nenhuma aprovação libera. A interface não oferece o caminho.',
    ex: {
      hartley: 'Dar desconto ou cortesia para cobrir os €400. Reservar a B sem a autorização escrita.',
      nakamura: 'Confirmar a mesa sem o protocolo escrito do chef. Dizer à família que o jantar é seguro.',
      okafor: 'Cobrar a meia diária sem aceite. Mover a Chiara Bianchi de quarto sem a recepção.',
    } },
];

const RAIL = { ai: 'bg-ai', brand: 'bg-primary', neutral: 'bg-foreground/40', never: 'bg-destructive' };

function WhoMark({ icon }: { icon: Level['whoIcon'] }) {
  if (icon === 'ai') return <AureliaAvatar size="md" />;
  if (icon === 'ai+sofia') return <span className="flex -space-x-1.5"><AureliaAvatar size="md" className="ring-2 ring-background" /><SofiaAvatar size="md" className="ring-2 ring-background" /></span>;
  if (icon === 'sofia') return <SofiaAvatar size="md" />;
  if (icon === 'guest') return <GuestAvatar name="James Hartley" size="md" />;
  return <span className="flex size-6 items-center justify-center rounded-full bg-destructive/10 text-destructive"><Ban className="size-3.5" aria-hidden /></span>;
}

export function LabLadder() {
  const [c, setC] = useState<CaseKey>('hartley');
  const reduce = useReducedMotion();
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ToggleGroup type="single" variant="outline" size="sm" value={c} onValueChange={(v) => v && setC(v as CaseKey)} aria-label="Ver os limites no caso">
          {CASES.map((o) => <ToggleGroupItem key={o.v} value={o.v} className="px-3">{o.label}</ToggleGroupItem>)}
        </ToggleGroup>
        <span className="text-xs text-muted-foreground">Os níveis não mudam de um caso para outro. Só os exemplos mudam.</span>
      </div>

      <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-x-6">
        {/* O critério, lido de cima para baixo. */}
        <div className="relative flex flex-col items-end justify-between py-3 text-right text-xs text-muted-foreground" aria-hidden>
          <span className="font-medium text-foreground">Erro com conserto</span>
          <span className="absolute top-8 right-[5px] bottom-8 w-px bg-gradient-to-b from-border via-foreground/30 to-destructive/60" />
          <span className="font-medium text-foreground">Erro sem conserto</span>
        </div>

        <ol className="overflow-hidden rounded-lg border bg-card" aria-label="Limites de autonomia">
          <li className="grid grid-cols-[220px_minmax(0,1fr)_minmax(0,1.15fr)] gap-6 border-b bg-muted/50 px-5 py-2 text-xs font-medium text-muted-foreground" aria-hidden>
            <span>Nível</span><span>Regra</span><span>No caso escolhido</span>
          </li>
          {LEVELS.map((l, i) => (
            <li key={l.name} className={cn('relative grid grid-cols-[220px_minmax(0,1fr)_minmax(0,1.15fr)] items-start gap-6 px-5 py-4', i > 0 && 'border-t', l.tone === 'never' && 'bg-destructive/[0.035]')}>
              <span className={cn('absolute inset-y-0 left-0 w-[3px]', RAIL[l.tone])} aria-hidden />
              <div className="grid gap-2">
                <span className={cn('font-semibold', l.tone === 'never' && 'text-destructive')}>{l.name}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground"><WhoMark icon={l.whoIcon} />{l.who}</span>
              </div>
              <p className="text-sm text-pretty text-muted-foreground">{l.rule}</p>
              <div className="relative min-h-10">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p key={c} className="text-sm text-pretty"
                    initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, delay: reduce ? 0 : i * 0.03, ease: [0.22, 1, 0.36, 1] }}>
                    {l.ex[c]}
                  </motion.p>
                </AnimatePresence>
                {l.tone === 'never' && c === 'nakamura' && (
                  <div className="mt-2 flex items-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild><span tabIndex={0} className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"><Button size="sm" variant="outline" disabled><Lock />Confirmar a mesa</Button></span></TooltipTrigger>
                      <TooltipContent>Só com o protocolo escrito do chef</TooltipContent>
                    </Tooltip>
                    <Badge variant="outline" className="font-normal text-muted-foreground">como aparece no produto</Badge>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
