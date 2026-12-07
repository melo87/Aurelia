// O símbolo da Aurelia: quatro pétalas em hélice (flor, movimento, inteligência), preenchidas com a cor do contexto
// (currentColor). Desenho do Léo (aurelia-ai.svg, 32×32). Substitui a faísca genérica dos produtos de IA. Mesma API
// de um ícone Lucide, para entrar onde um ícone entra (botões, badges, mapas de estado). Sempre ao lado do nome ou de
// um rótulo: o símbolo sozinho não explica quem agiu.
import { forwardRef } from 'react';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

const PETAL = 'M16 16C5 15 6 6 9 3C16 5 18 10 16 16Z';

export const AureliaMark = forwardRef<SVGSVGElement, LucideProps>(({ className, size, strokeWidth: _sw, absoluteStrokeWidth: _a, color, ...props }, ref) => (
  <svg ref={ref} viewBox="0 0 32 32" width={size ?? 24} height={size ?? 24} fill={color ?? 'currentColor'} aria-hidden="true"
    className={cn('lucide aurelia-mark shrink-0', className)} {...props}>
    {[0, 90, 180, 270].map((r) => <path key={r} d={PETAL} transform={r ? `rotate(${r} 16 16)` : undefined} />)}
  </svg>
));
AureliaMark.displayName = 'AureliaMark';
