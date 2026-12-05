// Anatomia da Aurelia · one articulated structure that shows why the product is built this way:
// three perspectives, one shared case, one human–AI cycle. Geometry in scene.ts (camera and solids from the
// Anatomy kit), colours from the design-system tokens.
//
// The figure serves the argument, so it asks nothing of the reader: it plays once when it comes into view
// and rests on the complete composition. The only control is the row of six moments, which doubles as the
// progress of the sequence; clicking one shows it. Each moment reveals only its own labels.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { H, LAYERS, VIEWS, W, scene, type Group, type Ink, type Mark, type Solid } from './scene';
import type { Flat } from './iso-kit';

// Token values (src/index.css). SVG presentation attributes can't read CSS variables, so styles do.
const C = {
  ink: 'var(--foreground)', muted: 'var(--muted-foreground)', line: '#8f958d', inkLine: '#59605a', edge: '#5f665f',
  brand: 'var(--primary)', ai: 'var(--ai)', aiSoft: 'var(--ai-muted)', warn: 'var(--warning)', soft: 'var(--muted)', paper: 'var(--background)',
};
const FACES: Record<Ink, { top: string; shades: string[]; edge: string }> = {
  paper: { top: '#ffffff', shades: ['#c9ccc3', '#d8dad2', '#e5e6df', '#eeeee8'], edge: C.edge },
  brand: { top: '#ffffff', shades: ['#c9ccc3', '#d8dad2', '#e5e6df', '#eeeee8'], edge: C.brand },
  ai: { top: '#f6f4fd', shades: ['#c4b9ec', '#d5ccf2', '#e3ddf7', '#eeeafb'], edge: '#5b47b8' },
};
// Out of focus, parts are washed out, never made transparent: nothing behind shows through.
const WASH: Record<Ink, { top: string; shades: string[]; edge: string }> = {
  paper: { top: '#fdfdfb', shades: ['#eaebe6', '#efefeb', '#f3f3ef', '#f7f7f4'], edge: '#cfd2cb' },
  brand: { top: '#fdfdfb', shades: ['#eaebe6', '#efefeb', '#f3f3ef', '#f7f7f4'], edge: '#c3cfca' },
  ai: { top: '#fbfaff', shades: ['#e9e5f8', '#eeebfa', '#f3f1fc', '#f6f4fd'], edge: '#d3ccf0' },
};
const T = { transition: 'fill 450ms ease, stroke 450ms ease' };

export interface Step { id: string; short: string; title: string; line: string; apart: number; focus: Group[] | 'all' }
export const STEPS: Step[] = [
  { id: 'sistema', short: 'Sistema', title: 'Uma estrutura', line: 'Perspectivas no alto, o caso no centro, o ciclo de trabalho na base.', apart: 0, focus: 'all' },
  { id: 'perspectivas', short: 'Perspectivas', title: 'Três perspectivas', line: 'Os mesmos casos, ordenados por prioridade, por tempo e por estado.', apart: 1, focus: ['views'] },
  { id: 'caso', short: 'Caso', title: 'Um caso', line: 'De qualquer perspectiva se chega ao mesmo caso. A síntese da Aurelia atravessa as três.', apart: 1, focus: ['beam', 'core'] },
  { id: 'momentos', short: 'Momentos', title: 'Três momentos', line: 'Entender o que subiu, intervir com julgamento, continuar com a Aurelia.', apart: 1, focus: ['cycle'] },
  { id: 'responsabilidade', short: 'Quem está com o caso', title: 'Quem está com o caso', line: 'A Aurelia executa por trás do caso. Uma exceção o devolve à concierge, que decide e o devolve.', apart: 1, focus: ['cycle', 'core'] },
  { id: 'completa', short: 'Completa', title: 'A Aurelia opera. A concierge julga.', line: 'Toda perspectiva chega ao mesmo caso, e todo caso circula entre a Aurelia e a concierge.', apart: 0, focus: 'all' },
];
const DWELL = [2200, 3200, 3800, 3000, 5000, 0];

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Assembled, the structure is shorter: the camera moves in (pivot near the floor) so it fills the same frame.
const GROW = 0.07;
const PIVOT = 690;
// The frame starts below the empty band over the perspectives' labels.
const TOP = 40;

function SolidView({ s, dim }: { s: Solid; dim: boolean }) {
  const f = (dim ? WASH : FACES)[s.ink];
  return (
    <g>
      <path d={s.paths.fill} style={{ ...T, fill: f.shades[1] }} />
      {s.paths.shades.map((d, i) => d && <path key={i} d={d} style={{ ...T, fill: f.shades[i] }} />)}
      <path d={s.paths.top} style={{ ...T, fill: f.top }} />
      {s.paths.bevel && <path d={s.paths.bevel} fill="none" stroke="#ffffff" strokeWidth={0.8} />}
      <path d={s.paths.crease} fill="none" style={{ ...T, stroke: f.edge }} strokeOpacity={0.3} strokeWidth={0.7} />
      <path d={s.paths.outline} fill="none" style={{ ...T, stroke: f.edge }} strokeWidth={1.1} strokeLinejoin="round" />
    </g>
  );
}

function MarkView({ m, dim }: { m: Mark; dim: boolean }) {
  const line = dim ? '#e1e3dd' : C.line, ink = dim ? '#dcdfd8' : C.inkLine, brand = dim ? '#c9d4d0' : C.brand;
  const ai = dim ? '#ddd7f3' : C.ai, warn = dim ? '#eedfc6' : C.warn;
  const round = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const st = (stroke: string) => ({ ...T, stroke });
  const fl = (fill: string) => ({ ...T, fill });
  switch (m.kind) {
    case 'line': return <path d={m.d} {...round} style={st(line)} strokeWidth={1.1} />;
    case 'inkline': return <path d={m.d} {...round} style={st(ink)} strokeWidth={1.4} />;
    case 'warnline': return <path d={m.d} {...round} style={st(warn)} strokeWidth={1.6} />;
    case 'fill': return <path d={m.d} style={fl(dim ? '#f8f8f5' : C.soft)} />;
    case 'soft': return <path d={m.d} style={fl(dim ? '#f7f7f3' : '#eef0ec')} />;
    case 'brandfill': return <path d={m.d} style={fl(brand)} />;
    case 'aifill': return <path d={m.d} style={fl(ai)} />;
    case 'brandline': return <path d={m.d} {...round} style={st(brand)} strokeWidth={1.5} />;
    case 'ailine': return <path d={m.d} {...round} style={st(ai)} strokeWidth={1.5} />;
    case 'aiplane': return <path d={m.d} fill="none" style={st(ai)} strokeOpacity={0.6} strokeWidth={1.1} strokeDasharray="1 4" strokeLinecap="round" />;
    case 'ringbrand': return <path d={m.d} {...round} style={st(brand)} strokeWidth={2.6} />;
    case 'ringai': return <path d={m.d} {...round} style={st(ai)} strokeWidth={2.6} strokeDasharray="2 6" />;
    case 'proj': return <path d={m.d} {...round} style={st(brand)} strokeWidth={1.1} strokeDasharray="3 4" />;
  }
}

// A short annotation: a name and at most one line under it; a hairline to a dot on the part it names.
function Note({ at, to, children, anchor = 'start', tone = 'ink', show = true, sub }: {
  at: Flat; to?: Flat; children: string; anchor?: 'start' | 'end' | 'middle'; tone?: 'ink' | 'ai' | 'brand' | 'muted'; show?: boolean; sub?: string;
}) {
  const fill = tone === 'ai' ? C.ai : tone === 'brand' ? C.brand : tone === 'muted' ? C.muted : C.ink;
  const from: Flat = [at[0] + (anchor === 'start' ? -8 : 8), at[1] - 5];
  return (
    <g className="transition-opacity duration-500" style={{ opacity: show ? 1 : 0 }} aria-hidden>
      {to && <>
        <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={C.muted} strokeOpacity={0.6} strokeWidth={0.9} fill="none" />
        <circle cx={to[0]} cy={to[1]} r={2.2} fill={C.paper} stroke={C.muted} strokeWidth={1} />
      </>}
      <text x={at[0]} y={at[1]} textAnchor={anchor} fontSize={16.5} fontWeight={600} fill={fill}>{children}</text>
      {sub && <text x={at[0]} y={at[1] + 21} textAnchor={anchor} fontSize={14.5} fill={C.muted}>{sub}</text>}
    </g>
  );
}

function Pill({ at, children, tone, show = true, sub, align = 'middle' }: { at: Flat; children: string; tone: 'brand' | 'ai'; show?: boolean; sub?: string; align?: 'start' | 'middle' | 'end' }) {
  const w = children.length * 9.2 + 30;
  const sx = align === 'start' ? at[0] - w / 2 : align === 'end' ? at[0] + w / 2 : at[0];
  return (
    <g className="transition-opacity duration-500" style={{ opacity: show ? 1 : 0 }} aria-hidden>
      <rect x={at[0] - w / 2} y={at[1] - 16} width={w} height={32} rx={16} fill={tone === 'ai' ? C.aiSoft : C.paper} stroke={tone === 'ai' ? C.ai : C.brand} strokeWidth={1.2} />
      <text x={at[0]} y={at[1] + 5} textAnchor="middle" fontSize={16.5} fontWeight={600} fill={tone === 'ai' ? C.ai : C.brand}>{children}</text>
      {sub && <text x={sx} y={at[1] + 38} textAnchor={align} fontSize={14.5} fill={C.muted}>{sub}</text>}
    </g>
  );
}

export const FIGURE_LABEL =
  'Anatomia da Aurelia. No alto, três painéis: Inbox, ordenada por prioridade; Timeline, por tempo; Kanban, por estado. ' +
  'Um item de cada painel é o mesmo caso, e três linhas descem deles, atravessam o plano da síntese da Aurelia e se encontram nesse caso. ' +
  'O caso é um núcleo de quatro camadas: Contexto, Atividades, Intervenção e Comunicação. ' +
  'Na base, um anel com Entender, Intervir e Continuar. A metade da frente, de Entender a Continuar, está com a concierge; ' +
  'a metade de trás, por trás do caso, está com a Aurelia, que executa e acompanha até que uma nova exceção devolva o caso à concierge.';

// `after` sits beside the caption: the way out of the figure, into the product.
export function Anatomy({ className, autoplay = true, after }: { className?: string; autoplay?: boolean; after?: ReactNode }) {
  const last = STEPS.length - 1;
  const [step, setStep] = useState(last);       // at rest, and without motion, the complete composition
  const [playing, setPlaying] = useState(false);
  const [apart, setApart] = useState(STEPS[last]!.apart);
  const [tok, setTok] = useState(150);
  const root = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const cur = STEPS[step]!;
  const target = cur.apart;

  // explode: a critically damped spring, only while moving
  const v = useRef({ x: apart, vel: 0 });
  useEffect(() => {
    if (reduced()) { v.current = { x: target, vel: 0 }; setApart(target); return; }
    let raf = 0, prev = 0;
    const tick = (now: number) => {
      const dt = prev ? Math.min((now - prev) / 1000, 1 / 30) : 1 / 60; prev = now;
      const s = v.current, w = 1 / 0.24;
      for (let i = 0; i < 4; i++) { s.vel += (w * w * (target - s.x) - 2 * w * s.vel) * (dt / 4); s.x += s.vel * (dt / 4); }
      if (Math.abs(target - s.x) < 1e-3 && Math.abs(s.vel) < 1e-3) { s.x = target; s.vel = 0; setApart(target); return; }
      setApart(s.x); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  // who holds the case: a token travels the ring during that moment, and rests at Entender otherwise
  useEffect(() => {
    if (cur.id !== 'responsabilidade' || reduced()) { setTok(150); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => { setTok(150 - (((now - t0) / 4600) % 1) * 360); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cur.id]);

  // the sequence: one pass, then it rests on the complete composition
  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const id = window.setTimeout(() => setStep((s) => s + 1), DWELL[step]);
    return () => window.clearTimeout(id);
  }, [playing, step, last]);

  // plays once, the first time the figure is mostly on screen. Never under reduced motion.
  useEffect(() => {
    if (!autoplay || reduced() || !root.current) return;
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1]!;
      if (e.intersectionRatio > 0.55 && !played.current) { played.current = true; setStep(0); setPlaying(true); }
    }, { threshold: [0, 0.55, 1] });
    io.observe(root.current);
    return () => io.disconnect();
  }, [autoplay]);

  const lit = (g: Group) => cur.focus === 'all' || cur.focus.includes(g);
  const on = (...ids: string[]) => ids.includes(cur.id);
  const sc = useMemo(() => scene(apart), [apart]);
  const tokAi = (() => { const t = ((tok % 360) + 360) % 360; return t > 135 && t < 315; })(); // back half = Aurelia
  const tokAt = sc.ringPoint(tok);
  const items = [
    ...sc.solids.map((s) => ({ o: s.o!, k: s.key, el: <SolidView key={s.key} s={s} dim={!lit(s.group)} /> })),
    ...sc.marks.map((m) => ({ o: m.o!, k: m.key, el: <MarkView key={m.key} m={m} dim={!lit(m.group)} /> })),
    { o: (tokAi ? 1 : 3) * 10000 + 9999, k: 'token', el: ( // behind the case while the Aurelia holds it
      <g key="token" className="transition-opacity duration-500" style={{ opacity: on('responsabilidade') ? 1 : 0 }}>
        <circle cx={tokAt[0]} cy={tokAt[1]} r={10} fill={tokAi ? C.aiSoft : '#e3ece9'} />
        <circle cx={tokAt[0]} cy={tokAt[1]} r={6} fill={tokAi ? C.ai : C.brand} stroke="#fff" strokeWidth={1.5} />
      </g>
    ) },
  ].sort((a, b) => a.o - b.o);

  const right = Math.max(...sc.layerAnchor.map((p) => p[0])) + 150;
  const st = sc.stationAt;
  const show = (s: number) => { setPlaying(false); setStep(s); };

  return (
    <div ref={root} className={cn('grid gap-5', className)}>
      <figure className="overflow-hidden rounded-xl border bg-[#fbfbf8]">
        <svg viewBox={`0 ${TOP} ${W} ${H - TOP}`} role="img" aria-label={FIGURE_LABEL} className="block h-auto w-full select-none" style={{ fontFamily: 'inherit' }}>
          <defs>
            <pattern id="anat-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#efefe9" strokeWidth="0.6" /></pattern>
          </defs>
          <rect y={TOP} width={W} height={H - TOP} fill="url(#anat-grid)" />

          <g transform={`translate(${W / 2} ${PIVOT}) scale(${(1 + (1 - apart) * GROW).toFixed(4)}) translate(${-W / 2} ${-PIVOT})`}>
            {items.map(({ el, k }) => k.startsWith('beam')
              ? <g key={k} style={{ opacity: on('caso', 'completa') ? 1 : Math.max(0, apart * 1.4 - 0.4) }} className="transition-opacity duration-500">{el}</g>
              : el)}

            <g className="transition-opacity duration-500" style={{ opacity: lit('beam') ? 1 : 0.25 }}>
              {sc.beamNodes.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.4} fill={C.ai} stroke="#fff" strokeWidth={1.2} />)}
              <circle cx={sc.caseHit[0]} cy={sc.caseHit[1]} r={5} fill={C.brand} stroke="#fff" strokeWidth={1.5} />
            </g>

            {/* annotations: each moment shows only its own */}
            {VIEWS.map((vw, i) => (
              <Note key={vw.id} at={[sc.viewLabel[i]![0], sc.viewLabel[i]![1] - 30]} anchor="middle" tone={lit('views') ? 'ink' : 'muted'}
                sub={on('perspectivas') ? `por ${vw.axis}` : undefined}>{vw.name}</Note>
            ))}
            <Note at={[sc.beamLabel[0] - 16, sc.beamLabel[1] + 5]} anchor="end" tone="ai" show={on('caso')} sub="transversal às três">Síntese da Aurelia</Note>
            {LAYERS.map((name, i) => (
              <Note key={name} at={[right, sc.layerAnchor[i]![1] + 5]} to={sc.layerAnchor[i]} show={on('caso')}>{name}</Note>
            ))}
            <Note at={[right, sc.layerAnchor[3]![1] - 40]} to={sc.layerAnchor[3]} tone="brand" show={on('completa')}>Um caso</Note>

            <Pill at={[st[0]![0] - 44, st[0]![1] + 42]} tone="brand" align="end" show={on('sistema', 'momentos', 'responsabilidade', 'completa')} sub={on('momentos') ? 'o que subiu, e por quê' : undefined}>Entender</Pill>
            <Pill at={[st[1]![0], st[1]![1] + 44]} tone="brand" show={on('sistema', 'momentos', 'responsabilidade', 'completa')} sub={on('momentos') ? 'julgar, orientar, comunicar' : undefined}>Intervir</Pill>
            <Pill at={[st[2]![0] + 48, st[2]![1] + 42]} tone="ai" align="start" show={on('sistema', 'momentos', 'responsabilidade', 'completa')} sub={on('momentos') ? 'a Aurelia executa e acompanha' : undefined}>Continuar</Pill>

            <Note at={[st[1]![0] - 200, st[1]![1] + 30]} anchor="end" tone="brand" show={on('responsabilidade')} sub="decide e comunica">Com a concierge</Note>
            <Note at={[st[2]![0] + 26, st[2]![1] - 70]} tone="ai" show={on('responsabilidade')} sub="executa por trás do caso">Com a Aurelia</Note>
            <Note at={[st[0]![0] - 26, st[0]![1] - 62]} anchor="end" tone="muted" show={on('responsabilidade')} sub="volta para a concierge">Nova exceção</Note>
          </g>
        </svg>
      </figure>

      {/* the six moments: progress of the sequence, and the only control */}
      <div className="grid gap-3">
        <div className="flex items-start gap-3">
          <ol aria-label="Momentos da Anatomia" className="grid flex-1 grid-cols-6 gap-2">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button type="button" onClick={() => show(i)} aria-current={i === step ? 'step' : undefined}
                  className="group grid w-full gap-1.5 rounded-md pt-1 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  <span className="relative h-px overflow-hidden rounded-full bg-border">
                    <span className={cn('absolute inset-y-0 left-0 rounded-full bg-foreground/60', i < step || (i === step && !playing) ? 'w-full' : 'w-0')}
                      style={i === step && playing && DWELL[i] ? { animation: `anat-fill ${DWELL[i]}ms linear forwards` } : undefined} />
                  </span>
                  <span className={cn('text-[11px] transition-colors', i === step ? 'font-medium text-foreground' : 'text-muted-foreground/80 group-hover:text-foreground')}>
                    <span className="tabular-nums">{i + 1}</span> {s.short}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <Button variant="ghost" size="icon" className="-mt-1.5 size-7 shrink-0 text-muted-foreground" onClick={() => { setStep(0); setPlaying(true); }} aria-label="Ver a sequência de novo">
            <RotateCcw />
          </Button>
        </div>
        <div className="flex items-start justify-between gap-10">
          <p className="min-h-14 max-w-2xl text-lg text-pretty" aria-live="polite">
            <span className="font-semibold">{cur.title}</span> <span className="text-muted-foreground">{cur.line}</span>
          </p>
          {after && <div className="shrink-0">{after}</div>}
        </div>
      </div>
      <style>{'@keyframes anat-fill{from{width:0}to{width:100%}}'}</style>
    </div>
  );
}
