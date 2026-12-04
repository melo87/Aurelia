// Study page for the Anatomia da Aurelia (not in the case-study nav yet): the live figure, the static plate,
// then every step as a still, so the idea can be judged before its language spreads to the rest of the defence.
import { Anatomy, STEPS } from '@/components/anatomy/Anatomy';
import { PageIntro, SiteFrame } from './Site';

export default function Anatomia() {
  return (
    <SiteFrame title="Anatomia da Aurelia · estudo">
      <PageIntro eyebrow="Estudo visual · Anatomia da Aurelia" title="A Aurelia opera. A concierge julga.">
        <p>Três perspectivas. Um núcleo compartilhado. Um ciclo de trabalho.</p>
      </PageIntro>

      <section aria-labelledby="sequencia" className="grid gap-3">
        <h2 id="sequencia" className="text-sm font-semibold">Sequência (toca uma vez ao entrar na tela, cerca de 16 s)</h2>
        <Anatomy />
      </section>

      <section aria-labelledby="prancha" className="grid gap-3">
        <h2 id="prancha" className="text-sm font-semibold">Prancha estática: a mesma leitura sem animação (e o que aparece com movimento reduzido)</h2>
        <Anatomy plate still autoplay={false} className="[&>div:last-of-type]:hidden [&>p]:hidden" />
      </section>

      <section aria-labelledby="quadros" className="grid gap-3">
        <h2 id="quadros" className="text-sm font-semibold">Os seis quadros da sequência</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8">
          {STEPS.map((s, i) => (
            <figure key={s.id} className="grid gap-2">
              <Anatomy initialStep={i} autoplay={false} still className="[&>div]:hidden [&>ul]:hidden [&>p]:hidden" />
              <figcaption className="text-sm"><span className="tabular text-muted-foreground">{i + 1}.</span> <span className="font-medium">{s.title}</span> <span className="text-muted-foreground">{s.line}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}
