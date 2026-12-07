// Marca institucional da Aurelia: o mesmo símbolo da inteligência (AureliaMark), em verde da plataforma e sem
// container, com o wordmark em Inter 18/500, tracking −0,03 em. Símbolo 24 px, gap 8 px. Verde = a plataforma;
// violeta = a inteligência em atuação (só sugestões, síntese, autoria, atividades autônomas e avatar da IA).
import { cn } from '@/lib/utils';
import { AureliaMark } from './aurelia-mark';

export function AureliaBrand({ className, wordmark = true }: { className?: string; wordmark?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2 text-primary', className)}>
      <AureliaMark className="size-6" />
      {wordmark && <span className="font-brand text-[18px] leading-none font-semibold tracking-[-0.02em]">Aurelia</span>}
    </span>
  );
}
