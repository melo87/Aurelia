// O símbolo da Aurelia: quatro pétalas em X, preenchidas com a cor do contexto (currentColor). Substitui a faísca
// genérica dos produtos de IA. Mesma API de um ícone Lucide, para entrar onde um ícone entra (botões, badges, mapas
// de estado). Sempre ao lado do nome ou de um rótulo: o símbolo sozinho não explica quem agiu.
import { forwardRef } from 'react';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

const PETAL = 'M12 11C9.7 9.7 8.7 5.9 10 3.7c.9-1.5 3.1-1.5 4 0 1.3 2.2.3 6-2 7.3Z';

export const AureliaMark = forwardRef<SVGSVGElement, LucideProps>(({ className, size, strokeWidth: _sw, absoluteStrokeWidth: _a, color, ...props }, ref) => (
  <svg ref={ref} viewBox="0 0 24 24" width={size ?? 24} height={size ?? 24} fill={color ?? 'currentColor'} aria-hidden="true"
    className={cn('lucide aurelia-mark shrink-0', className)} {...props}>
    {[45, 135, 225, 315].map((r) => <path key={r} d={PETAL} transform={`rotate(${r} 12 12)`} />)}
  </svg>
));
AureliaMark.displayName = 'AureliaMark';
