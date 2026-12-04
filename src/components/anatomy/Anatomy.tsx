// Anatomia da Aurelia · one articulated structure that shows why the product is built this way:
// three perspectives, one shared case, one human–AI cycle. Geometry in scene.ts (Anatomy kit camera),
// colours from the design-system tokens, motion by one rAF loop that only runs while something moves.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { H, LAYERS, VIEWS, W, scene, type Group, type Ink, type Mark, type Solid } from './scene';
import type { Flat } from './iso-kit';

// Token values (src/index.css). SVG presentation attributes can't read CSS variables, so the styles do.
const C = {
  ink: 'var(--foreground)', muted: 'var(--muted-foreground)', line: '#a3a89f', edge: '#7c827a',
  brand: 'var(--primary)', ai: 'var(--ai)', aiSoft: 'var(--ai-muted)', soft: 'var(--muted)', paper: 'var(--background)',
};
const FACES: Record<Ink, { top: string; shades: string[]; edge: string }> = {
  paper: { top: '#ffffff', shades: ['#cfd1c9', '#dcddd5', '#e7e7e0', '#efefe9'], edge: C.edge },
  brand: { top: '#ffffff', shades: ['#cfd1c9', '#dcddd5', '#e7e7e0', '#efefe9'], edge: C.brand },
  ai: { top: '#f6f4fd', shades: ['#c9bfee', '#d8d0f3', '#e5dff8', '#efebfb'], edge: '#5b47b8' },
};

export interface Step { id: string; short: string; title: string; line: string; apart: number; focus: Group[] | 'all' }
export const STEPS: Step[] = [
  { id: 'sistema', short: 'Sistema', title: 'Um sistema', line: 'Três perspectivas, um núcleo compartilhado, um ciclo de trabalho.', apart: 0, focus: 'all' },
  { id: 'perspectivas', short: 'Perspectivas', title: 'Três perspectivas', line: 'Os mesmos casos, ordenados por prioridade, por tempo e por estado. Não são três sistemas.', apart: 1, focus: ['views'] },
  { id: 'caso', short: 'Caso', title: 'Um caso', line: 'De qualquer perspectiva se chega ao mesmo caso: contexto, atividades, intervenção e comunicação. A síntese da Aurelia atravessa as três.', apart: 1, focus: ['beam', 'core'] },
  { id: 'momentos', short: 'Momentos', title: 'Três momentos', line: 'Entender o que subiu, intervir com julgamento, continuar com a Aurelia.', apart: 1, focus: ['cycle'] },
  { id: 'responsabilidade', short: 'Quem está com o caso', title: 'Quem está com o caso', line: 'A Aurelia executa por trás do caso. Uma exceção o devolve à concierge, que decide e o devolve.', apart: 1, focus: ['cycle', 'core'] },
  { id: 'completa', short: 'Completa', title: 'A Aurelia opera. A concierge julga.', line: 'Três perspectivas. Um núcleo compartilhado. Um ciclo de trabalho.', apart: 0, focus: 'all' },
];
const DWELL = [1800, 3000, 3600, 2800, 4800, 0];

// Assembled, the structure is shorter: the camera moves in (pivot near the floor) so it fills the same frame.
const GROW = 0.07;
const PIVOT = 690;
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const WASH: Record<Ink, { top: string; shades: string[]; edge: string }> = {
  paper: { top: '#fdfdfb', shades: ['#ecede8', '#f0f0ec', '#f4f4f0', '#f7f7f4'], edge: '#d3d6cf' },
  brand: { top: '#fdfdfb', shades: ['#ecede8', '#f0f0ec', '#f4f4f0', '#f7f7f4'], edge: '#c3cfca' },
  ai: { top: '#fbfaff', shades: ['#ebe7f9', '#efecfa', '#f3f1fc', '#f6f4fd'], edge: '#d6cff1' },
};
const T = { transition: 'fill 500ms ease, stroke 500ms ease' };

function SolidView({ s, dim }: { s: Solid; dim: boolean }) {
  const f = (dim ? WASH : FACES)[s.ink];
  return (
    <g>
      <path d={s.paths.fill} style={{ ...T, fill: f.shades[1] }} />
      {s.paths.shades.map((d, i) => d && <path key={i} d={d} style={{ ...T, fill: f.shades[i] }} />)}
      <path d={s.paths.top} style={{ ...T, fill: f.top }} />
      {s.paths.bevel && <path d={s.paths.bevel} fill="none" stroke="#ffffff" strokeWidth={0.8} />}
      <path d={s.paths.crease} fill="none" style={{ ...T, stroke: f.edge }} strokeOpacity={0.35} strokeWidth={0.7} />
      <path d={s.paths.outline} fill="none" style={{ ...T, stroke: f.edge }} strokeWidth={0.95} strokeLinejoin="round" />
    </g>
  );
}

function MarkView({ m, dim }: { m: Mark; dim: boolean }) {
  const line = dim ? '#e1e3dd' : C.line, brand = dim ? '#c9d4d0' : C.brand, ai = dim ? '#ddd7f3' : C.ai;
  const round = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const st = (stroke: string) => ({ ...T, stroke });
  const fl = (fill: string) => ({ ...T, fill });
  switch (m.kind) {
    case 'line': return <path d={m.d} {...round} style={st(line)} strokeWidth={1.1} />;
    case 'fill': return <path d={m.d} style={fl(dim ? '#f8f8f5' : C.soft)} />;
    case 'soft': return <path d={m.d} style={fl(dim ? '#f7f7f3' : '#f2f2ed')} />;
    case 'brandfill': return <path d={m.d} style={fl(brand)} />;
    case 'aifill': return <path d={m.d} style={fl(ai)} />;
    case 'brandline': return <path d={m.d} {...round} style={st(brand)} strokeWidth={1.4} />;
    case 'ailine': return <path d={m.d} {...round} style={st(ai)} strokeWidth={1.3} />;
    case 'aiplane': return <path d={m.d} fill="none" style={st(ai)} strokeOpacity={0.55} strokeWidth={1} strokeDasharray="1 4" strokeLinecap="round" />;
    case 'ringbrand': return <path d={m.d} {...round} style={st(brand)} strokeWidth={2.4} />;
    case 'ringai': return <path d={m.d} {...round} style={st(ai)} strokeWidth={2.4} strokeDasharray="2 6" />;
    case 'proj': return <path d={m.d} {...round} style={st(brand)} strokeWidth={1} strokeDasharray="3 4" />;
  }
}

// A short annotation: text, and a hairline that ends on a dot on the part it names.
function Note({ at, to, children, anchor = 'start', tone = 'ink', show = true, sub }: {
  at: Flat; to?: Flat; children: string; anchor?: 'start' | 'end' | 'middle'; tone?: 'ink' | 'ai' | 'brand' | 'muted'; show?: boolean; sub?: string;
}) {
  const fill = tone === 'ai' ? C.ai : tone === 'brand' ? C.brand : tone === 'muted' ? C.muted : C.ink;
  const lineEnd: Flat = to ? [at[0] + (anchor === 'end' ? 6 : anchor === 'start' ? -6 : 0), at[1] - 4] : at;
  return (
    <g className="transition-opacity duration-500" style={{ opacity: show ? 1 : 0 }} aria-hidden>
      {to && <>
        <path d={`M${lineEnd[0]} ${lineEnd[1]}L${to[0]} ${to[1]}`} stroke={C.muted} strokeOpacity={0.55} strokeWidth={0.8} fill="none" />
        <circle cx={to[0]} cy={to[1]} r={2} fill={C.paper} stroke={C.muted} strokeWidth={0.9} />
      </>}
      <text x={at[0]} y={at[1]} textAnchor={anchor} fontSize={13} fontWeight={600} fill={fill}>{children}</text>
      {sub && <text x={at[0]} y={at[1] + 16} textAnchor={anchor} fontSize={12} fill={C.muted}>{sub}</text>}
    </g>
  );
}

function Pill({ at, children, tone, show = true, sub, align = 'middle' }: { at: Flat; children: string; tone: 'brand' | 'ai'; show?: boolean; sub?: string; align?: 'start' | 'middle' | 'end' }) {
  const w = children.length * 7.6 + 22;
  const sx = align === 'start' ? at[0] - w / 2 : align === 'end' ? at[0] + w / 2 : at[0];
  return (
    <g className="transition-opacity duration-500" style={{ opacity: show ? 1 : 0 }} aria-hidden>
      <rect x={at[0] - w / 2} y={at[1] - 13} width={w} height={26} rx={13} fill={tone === 'ai' ? C.aiSoft : C.paper} stroke={tone === 'ai' ? C.ai : C.brand} strokeWidth={1} />
      <text x={at[0]} y={at[1] + 4.5} textAnchor="middle" fontSize={13} fontWeight={600} fill={tone === 'ai' ? C.ai : C.brand}>{children}</text>
      {sub && <text x={sx} y={at[1] + 32} textAnchor={align} fontSize={12} fill={C.muted}>{sub}</text>}
    </g>
  );
}

export const FIGURE_LABEL =
  'Anatomia da Aurelia. No alto, três painéis lado a lado: Inbox, ordenada por prioridade; Timeline, por tempo; Kanban, por estado. ' +
  'Um item de cada painel é o mesmo caso, e três linhas descem deles, atravessam uma faixa íris (a síntese da Aurelia, transversal às três) e se encontram no mesmo caso. ' +
  'O caso é um núcleo de quatro camadas: Contexto, Atividades, Intervenção e Comunicação. ' +
  'No chão, um anel com três estações: Entender, Intervir e Continuar. A metade da frente, de Entender a Continuar, está com a concierge; ' +
  'a metade de trás, por trás do caso, está com a Aurelia, que executa e acompanha até que uma nova exceção devolva o caso à concierge em Entender.';

export function Anatomy({ className, initialStep = 5, autoplay = true, still = false, plate = false }: { className?: string; initialStep?: number; autoplay?: boolean; still?: boolean; plate?: boolean }) {
  // `plate`: the complete figure taken apart with every label, the static reading (also the reduced-motion start)
  const startPlate = plate || (!still && reduced());
  const [step, setStep] = useState(startPlate ? 5 : initialStep);
  const [playing, setPlaying] = useState(false);
  const [apart, setApart] = useState(startPlate ? 1 : STEPS[initialStep]!.apart);
  const [manual, setManual] = useState<number | null>(startPlate ? 1 : null); // Montada/Decomposta chosen by hand
  const [tok, setTok] = useState(150);
  const root = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const target = manual ?? STEPS[step]!.apart;
  const cur = STEPS[step]!;

  // explode spring (critically damped), only while moving
  const v = useRef({ x: apart, vel: 0 });
  useEffect(() => {
    if (still || reduced()) { v.current = { x: target, vel: 0 }; setApart(target); return; }
    let raf = 0, last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
      const s = v.current, w = 1 / 0.22;
      for (let i = 0; i < 4; i++) { s.vel += (w * w * (target - s.x) - 2 * w * s.vel) * (dt / 4); s.x += s.vel * (dt / 4); }
      if (Math.abs(target - s.x) < 1e-3 && Math.abs(s.vel) < 1e-3) { s.x = target; s.vel = 0; setApart(target); return; }
      setApart(s.x); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, still]);

  // responsibility token: travels the ring during "Quem está com o caso" (and rests at Entender otherwise)
  useEffect(() => {
    if (cur.id !== 'responsabilidade' || still || reduced()) { setTok(150); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => {
      const t = ((now - t0) / 4200) % 1;              // one full cycle in 4.2 s
      setTok(150 - t * 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cur.id, still]);

  // the sequence: one pass, then it rests on the complete composition
  useEffect(() => {
    if (!playing) return;
    if (step >= STEPS.length - 1) { setPlaying(false); return; }
    const id = window.setTimeout(() => setStep((s) => s + 1), DWELL[step]);
    return () => window.clearTimeout(id);
  }, [playing, step]);

  const play = useCallback(() => { setManual(null); setStep(0); setPlaying(true); }, []);

  // autoplay once, the first time the figure is mostly on screen. Never under reduced motion.
  useEffect(() => {
    if (!autoplay || still || reduced() || !root.current) return;
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1]!;
      if (e.intersectionRatio > 0.6 && !played.current) { played.current = true; play(); }
    }, { threshold: [0, 0.6, 1] });
    io.observe(root.current);
    return () => io.disconnect();
  }, [autoplay, still, play]);

  const focus = cur.focus;
  const lit = (g: Group) => focus === 'all' || focus.includes(g);
  const sc = useMemo(() => scene(apart), [apart]);
  const tokAi = (() => { const t = ((tok % 360) + 360) % 360; return t > 135 && t < 315; })(); // back half = Aurelia
  const tokAt = sc.ringPoint(tok);
  const tokEl = (
    <g key="token" className="transition-opacity duration-500" style={{ opacity: cur.id === 'responsabilidade' ? 1 : 0 }}>
      <circle cx={tokAt[0]} cy={tokAt[1]} r={9} fill={tokAi ? C.aiSoft : '#e7efec'} />
      <circle cx={tokAt[0]} cy={tokAt[1]} r={5.5} fill={tokAi ? C.ai : C.brand} stroke="#fff" strokeWidth={1.5} />
    </g>
  );
  const items = useMemo(() => [
    { o: (tokAi ? 1 : 3) * 10000 + 9999, k: 'token', el: tokEl }, // behind the case while the Aurelia holds it
    ...sc.solids.map((s) => ({ o: s.o!, k: s.key, el: <SolidView key={s.key} s={s} dim={!lit(s.group)} /> })),
    ...sc.marks.map((m) => ({ o: m.o!, k: m.key, el: <MarkView key={m.key} m={m} dim={!lit(m.group)} /> })),
  ].sort((a, b) => a.o - b.o), [sc, step, tok]); // eslint-disable-line react-hooks/exhaustive-deps

  const isPlate = cur.id === 'completa' && target === 1;
  const on = (...ids: string[]) => ids.includes(cur.id) || (isPlate && ids.some((i) => ['perspectivas', 'caso', 'momentos'].includes(i)));

  // annotation anchors
  const right = Math.max(...sc.layerAnchor.map((p) => p[0])) + 150;
  const st = sc.stationAt;

  return (
    <div ref={root} className={cn('grid gap-4', className)}>
      <figure className="overflow-hidden rounded-xl border bg-[#fbfbf8]">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={FIGURE_LABEL} className="block h-auto w-full select-none" style={{ fontFamily: 'inherit' }}>
          {/* drafting grid, very faint */}
          <defs>
            <pattern id="anat-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#ecece6" strokeWidth="0.6" /></pattern>
          </defs>
          <rect width={W} height={H} fill="url(#anat-grid)" />
          <text x={28} y={36} fontSize={12} letterSpacing={0.4} fill={C.muted}>Fig. 1</text>
          <text x={W - 28} y={36} fontSize={12} textAnchor="end" fill={C.muted}>Anatomia da Aurelia</text>

          <g transform={`translate(${W / 2} ${PIVOT}) scale(${(1 + (1 - apart) * GROW).toFixed(4)}) translate(${-W / 2} ${-PIVOT})`}>
          {items.map(({ el, k }) => k.startsWith('beam')
            ? <g key={k} style={{ opacity: on('completa', 'caso') ? 1 : Math.max(0, apart * 1.4 - 0.4) }} className="transition-opacity duration-500">{el}</g>
            : el)}

          {/* nodes where each perspective's line crosses the synthesis */}
          <g className="transition-opacity duration-500" style={{ opacity: lit('beam') ? 1 : 0.25 }}>
            {sc.beamNodes.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.2} fill={C.ai} stroke="#fff" strokeWidth={1.2} />)}
            <circle cx={sc.caseHit[0]} cy={sc.caseHit[1]} r={4.5} fill={C.brand} stroke="#fff" strokeWidth={1.5} />
          </g>


          {/* ── annotations ── */}
          {VIEWS.map((vw, i) => (
            <Note key={vw.id} at={[sc.viewLabel[i]![0], sc.viewLabel[i]![1] - 26]} anchor="middle"
              sub={on('perspectivas', 'completa') ? `por ${vw.axis}` : undefined}>{vw.name}</Note>
          ))}
          <Note at={[sc.beamLabel[0] - 16, sc.beamLabel[1] + 4]} anchor="end" tone="ai" show={on('caso', 'completa')} sub="transversal às três">Síntese da Aurelia</Note>
          {LAYERS.map((name, i) => (
            <Note key={name} at={[right, sc.layerAnchor[i]![1] + 4]} to={sc.layerAnchor[i]} show={on('caso')}>{name}</Note>
          ))}
          <Note at={[right, sc.layerAnchor[3]![1] - 40]} tone="brand" show={cur.id === 'completa' && !isPlate} sub="detalhes compartilhados">Um caso</Note>
          {cur.id === 'completa' && !isPlate && <path d={`M${right - 8} ${sc.layerAnchor[3]![1] - 44}L${sc.layerAnchor[3]![0] + 2} ${sc.layerAnchor[3]![1]}`} stroke={C.muted} strokeOpacity={0.5} strokeWidth={0.8} />}

          <Pill at={[st[0]![0] - 44, st[0]![1] + 40]} tone="brand" align="end" show={!['perspectivas', 'caso'].includes(cur.id)} sub={on('momentos') ? 'o que subiu e por quê' : undefined}>Entender</Pill>
          <Pill at={[st[1]![0], st[1]![1] + 40]} tone="brand" show={!['perspectivas', 'caso'].includes(cur.id)} sub={on('momentos') ? 'julgar, orientar, comunicar' : undefined}>Intervir</Pill>
          <Pill at={[st[2]![0] + 48, st[2]![1] + 40]} tone="ai" align="start" show={!['perspectivas', 'caso'].includes(cur.id)} sub={on('momentos') ? 'a Aurelia executa e acompanha' : undefined}>Continuar</Pill>

          <Note at={[st[1]![0] - 190, st[1]![1] + 26]} anchor="end" tone="brand" show={on('responsabilidade')} sub="decide e comunica">Com a concierge</Note>
          <Note at={[st[2]![0] + 24, st[2]![1] - 66]} tone="ai" show={on('responsabilidade')} sub="executa por trás do caso">Com a Aurelia</Note>
          <Note at={[st[0]![0] - 24, st[0]![1] - 58]} anchor="end" tone="muted" show={on('responsabilidade', 'momentos')} sub="volta para a concierge">Nova exceção</Note>
          </g>
        </svg>

      </figure>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground" aria-label="Legenda">
        <li className="flex items-center gap-2"><svg width="22" height="6" aria-hidden><path d="M1 3H21" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" /></svg>Com a concierge</li>
        <li className="flex items-center gap-2"><svg width="22" height="6" aria-hidden><path d="M1 3H21" stroke="var(--ai)" strokeWidth="2.4" strokeDasharray="2 6" strokeLinecap="round" /></svg>Com a Aurelia</li>
        <li className="flex items-center gap-2"><svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="4" fill="var(--primary)" /></svg>O mesmo caso, em cada perspectiva</li>
        <li className="flex items-center gap-2"><svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="3.5" fill="var(--ai)" /></svg>Síntese da Aurelia</li>
      </ul>
      <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-4">
        <span className="tabular text-xs text-muted-foreground">{step + 1} / {STEPS.length}</span>
        <p><span className="font-semibold tracking-tight">{cur.title}</span> <span className="text-muted-foreground">{cur.line}</span></p>
      </div>

      {/* controls: never required to understand the figure */}
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => (playing ? setPlaying(false) : play())} aria-label={playing ? 'Pausar a sequência' : 'Reproduzir a sequência'}>
          {playing ? <Pause /> : step === STEPS.length - 1 ? <RotateCcw /> : <Play />}{playing ? 'Pausar' : 'Reproduzir'}
        </Button>
        <div role="group" aria-label="Etapas" className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <button key={s.id} type="button" onClick={() => { setPlaying(false); setManual(null); setStep(i); }}
              aria-current={i === step ? 'step' : undefined} title={s.title}
              className={cn('h-7 rounded-md px-2.5 text-xs outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                i === step ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground')}>
              {i + 1}. {s.short}
            </button>
          ))}
        </div>
        <ToggleGroup type="single" size="sm" variant="outline" className="ml-auto mr-px shrink-0" value={target === 1 ? 'decomposta' : 'montada'}
          onValueChange={(val) => { if (!val) return; setPlaying(false); setManual(val === 'decomposta' ? 1 : 0); }}>
          <ToggleGroupItem value="montada">Montada</ToggleGroupItem>
          <ToggleGroupItem value="decomposta">Decomposta</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <p className="sr-only" aria-live="polite">{cur.title}. {cur.line}</p>
    </div>
  );
}
