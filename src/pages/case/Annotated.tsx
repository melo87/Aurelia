// Recorte real do produto com anotações de design no lugar dos marcadores numerados: a região que importa ganha um
// contorno em tinta, e a anotação fica ao lado dela (abaixo, alinhada à região, ou à direita, na altura da região),
// ligada por uma guia. Composição estática: lê-se tudo de uma vez, sem operar nada. Causa e efeito: Motion.tsx.
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Note } from './Motion';

export type Mark = { x: number; y: number; w: number; h: number; kicker?: string; note: ReactNode };

const NOTE_W = 42; // abaixo: % da largura do recorte

export function Annotated({ src, alt, w, h, marks, place = 'below', className, frame = true }: {
  src: string; alt: string; w: number; h: number; marks: Mark[]; place?: 'below' | 'right'; className?: string; frame?: boolean;
}) {
  const right = place === 'right';
  return (
    <figure className={cn('grid content-start', right ? 'grid-cols-[minmax(0,1fr)_240px] gap-x-4' : 'gap-2', className)}>
      <div className={cn('relative self-start', frame && 'overflow-hidden rounded-xl border bg-card shadow-sm')}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" className="block h-auto w-full" />
        {marks.map((m, i) => (
          <span key={i} aria-hidden>
            <span className="absolute rounded-md outline-[1.5px] outline-offset-[3px] outline-dashed outline-annotation-line"
              style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` }} />
            {right
              ? <span className="absolute right-0 border-t border-dashed border-annotation-line/70" style={{ left: `calc(${m.x + m.w}% + 4px)`, top: `${m.y + m.h / 2}%` }} />
              : <span className="absolute bottom-0 border-l border-dashed border-annotation-line/70" style={{ left: `${m.x + m.w / 2}%`, top: `calc(${m.y + m.h}% + 4px)` }} />}
          </span>
        ))}
      </div>
      {right ? (
        <figcaption className="relative">
          {marks.map((m, i) => (
            <div key={i} className="absolute inset-x-0 flex -translate-y-1/2 items-center" style={{ top: `${m.y + m.h / 2}%` }}>
              <span aria-hidden className="-ml-4 mr-1 w-3 shrink-0 border-t border-dashed border-annotation-line/70" />
              <Note kicker={m.kicker} caret="none" className="flex-1">{m.note}</Note>
            </div>
          ))}
        </figcaption>
      ) : (
        <figcaption className="grid gap-y-2">
          {placeBelow(marks).map(({ m, left, row }, i) => {
            const cx = m.x + m.w / 2;
            return (
              <div key={i} className="relative col-start-1 pt-2" style={{ gridRowStart: row + 1, marginLeft: `${left}%`, width: `${NOTE_W}%` }}>
                <span aria-hidden className="absolute top-0 h-2 border-l border-dashed border-annotation-line/70" style={{ left: `${Math.min(96, Math.max(4, ((cx - left) / NOTE_W) * 100))}%` }} />
                <Note kicker={m.kicker} caret="none">{m.note}</Note>
              </div>
            );
          })}
        </figcaption>
      )}
    </figure>
  );
}

// Abaixo do recorte: todas as anotações na mesma linha, cada uma o mais perto possível da sua região. Se duas se
// sobrepõem, a seguinte é empurrada para a direita; se a última passa da borda, o conjunto volta para a esquerda.
function placeBelow(marks: Mark[]) {
  const GAP = 2;
  const sorted = marks.map((m, i) => ({ m, i, left: Math.min(Math.max(0, m.x + m.w / 2 - 8), 100 - NOTE_W) })).sort((p, q) => p.left - q.left);
  sorted.forEach((p, k) => { if (k > 0) p.left = Math.max(p.left, sorted[k - 1]!.left + NOTE_W + GAP); });
  const over = sorted.length ? sorted[sorted.length - 1]!.left + NOTE_W - 100 : 0;
  if (over > 0) sorted.forEach((p) => { p.left = Math.max(0, p.left - over); });
  return sorted.sort((p, q) => p.i - q.i).map(({ m, left }) => ({ m, left, row: 0 }));
}

// Um conceito de interaction design como legenda de uma evidência: o termo da área, pequeno, depois do argumento.
export function Term({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex w-fit items-center rounded-md bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground', className)} lang="en">{children}</span>;
}
