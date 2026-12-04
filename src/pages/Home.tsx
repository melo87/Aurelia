// Visão geral: the problem, the value, the concierge's role and the way in, in one screen; then the morning
// this work is about, and the order to read it in.
import { Link } from 'react-router';
import { ArrowRight, CalendarHeart, Lock, Sailboat } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lead, SiteFrame } from './Site';

const READ = [
  { to: '/explore', name: 'Explorar', line: 'Três conceitos, uma variável: a unidade de trabalho.' },
  { to: '/decide', name: 'Decidir', line: 'A escolha, o que ela custa, e a anatomia da solução.' },
  { to: '/fundamentos', name: 'Fundamentação', line: 'As decisões de cada momento, no produto.' },
  { to: '/aurelia', name: 'A Aurelia', line: 'O turno da Sofia, sem roteiro.' },
];

export default function Home() {
  return (
    <SiteFrame title="Visão geral" next={{ to: '/explore', label: 'Explorar os três conceitos' }}>
      {/* Problem, value, role, access: the first screen says all four */}
      <section className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center gap-12">
        <div className="grid gap-6">
          <Badge variant="outline" className="font-normal text-muted-foreground">Aurelia · concierge com agentes de IA para hotéis de luxo</Badge>
          <h1 className="text-5xl leading-[1.05] font-semibold tracking-tight text-balance">A Aurelia opera. A concierge julga.</h1>
          <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
            Uma concierge acompanha 40 hóspedes. Os agentes cuidam de transfers, reservas e fornecedores; para ela sobe só o que pede julgamento, autorização ou o que só ela sabe.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
            <Button size="lg" variant="outline" asChild><Link to="/decide">Como foi decidido</Link></Button>
          </div>
        </div>
        <figure className="overflow-hidden rounded-xl border bg-card shadow-lg shadow-black/5">
          <img src="/case/hero.webp" alt="A Aurelia com o caso dos Hartley aberto ao lado da Inbox: o privativo esgotou e cada alternativa quebra uma condição do pedido." width={880} height={660} className="block h-auto w-full" />
        </figure>
      </section>

      {/* The morning: the dilemma the brief poses, as three facts */}
      <section aria-labelledby="manha" className="grid gap-8">
        <Lead id="manha" kicker="O caso desta manhã" title="O barco dos Hartley no domingo não está mais disponível.">
          Casal VIP, quatro noites. A Aurelia já tem duas alternativas e um rascunho. Falta o que não está em sistema nenhum.
        </Lead>
        <div className="grid grid-cols-3 gap-4">
          <div className="grid content-start gap-3 rounded-xl border px-5 py-5">
            <span className="flex items-center gap-2 text-sm font-medium"><Sailboat className="size-4 text-muted-foreground" aria-hidden />O que pediram</span>
            <p className="text-2xl font-semibold tracking-tight">Privado, de preferência até €1.000</p>
            <p className="text-sm text-muted-foreground">Barco ao pôr do sol, domingo. Esgotado.</p>
          </div>
          <div className="grid content-start gap-3 rounded-xl border px-5 py-5">
            <span className="flex items-center gap-2 text-sm font-medium"><Lock className="size-4 text-muted-foreground" aria-hidden />O que existe</span>
            <dl className="grid gap-2">
              <div className="flex items-baseline justify-between gap-3"><dt>A · compartilhado</dt><dd className="tabular font-semibold">€700</dd></div>
              <div className="flex items-baseline justify-between gap-3"><dt>B · privado</dt><dd className="tabular font-semibold">€1.400</dd></div>
            </dl>
            <p className="text-sm text-muted-foreground">Cada uma quebra uma condição. Quem escolhe é o hóspede.</p>
          </div>
          <div className="grid content-start gap-3 rounded-xl border border-primary/30 bg-primary/[0.03] px-5 py-5">
            <span className="flex items-center gap-2 text-sm font-medium text-primary"><CalendarHeart className="size-4" aria-hidden />O que só a Sofia sabe</span>
            <p className="text-2xl font-semibold tracking-tight">Domingo é o 10º aniversário de casamento.</p>
            <p className="text-sm text-muted-foreground">E isso muda como a mensagem deve ser escrita.</p>
          </div>
        </div>
      </section>

      <nav aria-label="Como ler este trabalho" className="grid grid-cols-4 gap-4 border-t pt-8">
        {READ.map((r, i) => (
          <Link key={r.to} to={r.to} className="group grid content-start gap-1 rounded-lg p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <span className="tabular text-xs text-muted-foreground">{i + 1}</span>
            <span className="flex items-center gap-1.5 font-medium">{r.name}<ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
            <span className="text-sm text-pretty text-muted-foreground">{r.line}</span>
          </Link>
        ))}
        <p className="col-span-4 pt-2 text-xs text-muted-foreground">Desktop a partir de 1440 px. Hotel, hóspedes e fornecedores são fictícios; o que é suposição está marcado onde aparece.</p>
      </nav>
    </SiteFrame>
  );
}
