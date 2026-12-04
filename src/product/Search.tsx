// Search across the workspace (⌘K), on the shadcn Command pattern. It finds cases by guest, room, title, nature,
// service and the words of each case's context, plus a short list of synonyms from this scenario. It is a word
// search and says so: there are no embeddings and no language interpretation behind it.
import { useEffect, useMemo, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import { SYNONYMS } from '../data/cases';
import { useSession } from '../session';
import { useCases, type LiveCase } from './model';
import { STATE_ICON, useCaseSheet } from './caseui';

const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// Each synonym family, normalised, so "lancha" finds "barco" and "barco" finds "boat".
const FAMILIES = Object.entries(SYNONYMS).map(([k, v]) => [k, ...v].map(norm));

interface Hit { c: LiveCase; score: number; why?: string }
function fields(c: LiveCase): [string, number, string][] {
  const g = guestById(c.guestId);
  return [
    [g.name, 6, 'hóspede'], [g.room ? `quarto ${g.room} ${g.room}` : '', 6, 'quarto'], [c.title, 5, 'título'],
    [c.kind, 3, 'natureza'], [c.service ?? '', 3, 'serviço'], [c.summary, 2, 'contexto'], [c.keywords.join(' '), 2, 'contexto'],
    [(c.context ?? []).map((p) => p.value).join(' '), 1, 'contexto'],
  ];
}
export function searchCases(all: LiveCase[], q: string): Hit[] {
  const tokens = norm(q).split(/\s+/).filter((t) => t.length > 1 || /\d/.test(t));
  if (!tokens.length) return [];
  const hits: Hit[] = [];
  for (const c of all) {
    const fs = fields(c).map(([t, w, label]) => [norm(t), w, label] as const);
    let score = 0; let why: string | undefined; let ok = true;
    for (const tok of tokens) {
      const direct = fs.filter(([t]) => t.includes(tok));
      if (direct.length) { score += Math.max(...direct.map(([, w]) => w)); continue; }
      // A synonym: the token belongs to a family, and another word of the family is in the case.
      const fam = FAMILIES.find((f) => f.some((w) => w === tok || (tok.length > 3 && w.startsWith(tok))));
      const alt = fam?.find((w) => fs.some(([t]) => t.includes(w)));
      if (alt) { score += 1; why = `“${tok}” ≈ ${alt}`; continue; }
      ok = false; break;
    }
    if (ok) hits.push({ c, score: score + (c.state === 'needs-you' ? 2 : c.state === 'done' ? 0 : 1), why });
  }
  return hits.sort((a, b) => b.score - a.score);
}

export function SearchButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label="Buscar casos e hóspedes"
        className="h-8 w-72 justify-start gap-2 px-2.5 font-normal text-muted-foreground">
        <SearchIcon />Buscar casos, hóspedes…<Kbd className="ml-auto">⌘K</Kbd>
      </Button>
      <SearchDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { all, byId, today } = useCases();
  const { s } = useSession();
  const { open: openCase } = useCaseSheet();
  const [q, setQ] = useState('');
  useEffect(() => { if (!open) setQ(''); }, [open]);
  const hits = useMemo(() => searchCases(all, q), [all, q]);
  const select = (id: string) => { onOpenChange(false); openCase(id); };
  const recent = s.recent.map(byId).filter(Boolean) as LiveCase[];
  const active = hits.filter((h) => h.c.state !== 'done');
  const closed = hits.filter((h) => h.c.state === 'done');

  return (
    // The shadcn CommandDialog composition, with cmdk's own filter off: results come from searchCases().
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader className="sr-only"><DialogTitle>Buscar</DialogTitle><DialogDescription>Casos por hóspede, quarto, ocorrência, serviço ou termos do contexto</DialogDescription></DialogHeader>
      <DialogContent className="top-[20%] translate-y-0 overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
      <Command shouldFilter={false} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]]:h-12 [&_[cmdk-input]]:h-12" loop>
      <CommandInput value={q} onValueChange={setQ} placeholder="Nakamura, 214, alergia, lancha…" aria-label="Buscar" />
      <CommandList className="max-h-[420px]">
        {q.trim() ? (
          <>
            <CommandEmpty>Nenhum caso com esses termos.</CommandEmpty>
            {active.length > 0 && <CommandGroup heading="Casos abertos">{active.slice(0, 8).map((h) => <Result key={h.c.id} h={h} onSelect={select} />)}</CommandGroup>}
            {closed.length > 0 && <CommandGroup heading="Concluídos">{closed.slice(0, 6).map((h) => <Result key={h.c.id} h={h} onSelect={select} />)}</CommandGroup>}
          </>
        ) : (
          <>
            {recent.length > 0 && <CommandGroup heading="Recentes">{recent.map((c) => <Result key={c.id} h={{ c, score: 0 }} onSelect={select} />)}</CommandGroup>}
            <CommandGroup heading="Precisa de você hoje">{today.map((c) => <Result key={c.id} h={{ c, score: 0 }} onSelect={select} />)}</CommandGroup>
          </>
        )}
      </CommandList>
      <p className="border-t px-3 py-2 text-xs text-muted-foreground">Busca por palavras e sinônimos simples deste cenário. Não é busca semântica.</p>
      </Command>
      </DialogContent>
    </Dialog>
  );
}

function Result({ h, onSelect }: { h: Hit; onSelect: (id: string) => void }) {
  const { c } = h;
  const g = guestById(c.guestId);
  const Icon = STATE_ICON[c.state];
  return (
    <CommandItem value={c.id} onSelect={() => onSelect(c.id)} className="gap-3 !py-2">
      <Icon className={cn('!size-4', c.state === 'needs-you' ? 'text-warning' : c.state === 'done' ? 'text-success' : 'text-muted-foreground')} aria-hidden />
      <span className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate font-medium">{c.title}</span>
        <span className="truncate text-xs text-muted-foreground">{g.name}{g.room ? ` · quarto ${g.room}` : ''} · {c.status}</span>
      </span>
      {c.safety && c.state !== 'done' && <Badge variant="destructive">Segurança</Badge>}
      {h.why && <Badge variant="outline" className="font-normal">{h.why}</Badge>}
    </CommandItem>
  );
}
