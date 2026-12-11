// Versão sempre atual. Abrir o link ou recarregar já traz a última publicação (o HTML não fica em cache
// e os arquivos têm hash). O risco é uma aba deixada aberta: o app segue o pacote que carregou.
// Ao voltar para a aba (ou para a página pelo Voltar do navegador), confere a publicação e, se mudou, recarrega.
// Só em produção; nunca no meio do uso, só quando a aba volta a ficar visível.

const BUNDLE = /\/assets\/index-[\w-]+\.js/;
const loaded = () => document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]')?.getAttribute('src')?.match(BUNDLE)?.[0];

let last = 0;
async function check() {
  const mine = loaded();
  if (!mine || Date.now() - last < 30_000) return;
  last = Date.now();
  try {
    const html = await (await fetch('/', { cache: 'no-store' })).text();
    const live = html.match(BUNDLE)?.[0];
    if (live && live !== mine) location.reload();
  } catch {
    // Sem rede: segue com a versão carregada.
  }
}

export function keepFresh() {
  if (!import.meta.env.PROD) return;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void check(); });
  // Voltar/Avançar pode restaurar a página inteira da memória do navegador (bfcache).
  window.addEventListener('pageshow', (e) => { if (e.persisted) void check(); });
}
