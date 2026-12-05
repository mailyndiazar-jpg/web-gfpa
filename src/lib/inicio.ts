import { FUENTES_ECONOMIA, FUENTES_NOTICIAS, leerRss, type Noticia, type FuenteNoticias } from '@/core/inicio/noticias';
import { URL_BCRA_VARIABLES, elegirIndicadores, type Indicador } from '@/core/inicio/indicadores';

const ENCABEZADOS = { 'User-Agent': 'Mozilla/5.0 (compatible; PortalGFPA/1.0)' };

/** Variables del día del BCRA. Se guardan en caché 1 hora. null si la API no responde. */
export async function indicadoresDelDia(): Promise<Indicador[] | null> {
  try {
    const r = await fetch(URL_BCRA_VARIABLES, { headers: ENCABEZADOS, signal: AbortSignal.timeout(7000), next: { revalidate: 3600 } });
    if (!r.ok) return null;
    const lista = elegirIndicadores(await r.json());
    return lista.length ? lista : null;
  } catch {
    return null;
  }
}

/** Titulares de cada fuente (caché 30 minutos). Una fuente que falla no frena a las demás. */
export async function noticiasDelDia(): Promise<{ noticias: Noticia[]; caidas: FuenteNoticias[] }> {
  const res = await Promise.all(FUENTES_NOTICIAS.map(async (f) => {
    try {
      const r = await fetch(f.url, { headers: ENCABEZADOS, signal: AbortSignal.timeout(7000), next: { revalidate: 1800 } });
      if (!r.ok) return { f, lista: null };
      const lista = leerRss(await r.text(), f);
      return { f, lista: lista.length ? lista : null };
    } catch {
      return { f, lista: null };
    }
  }));
  return { noticias: res.flatMap((x) => x.lista ?? []), caidas: res.filter((x) => !x.lista).map((x) => x.f) };
}

/** Titulares de economía de La Nación, Clarín e Infobae para la página pública (caché 20 minutos). */
export async function titularesEconomia(maximo = 5): Promise<{ medio: string; noticias: Noticia[] }[]> {
  return Promise.all(FUENTES_ECONOMIA.map(async (f) => {
    try {
      const r = await fetch(f.url, { headers: ENCABEZADOS, signal: AbortSignal.timeout(7000), next: { revalidate: 1200 } });
      return { medio: f.medio, noticias: r.ok ? leerRss(await r.text(), f, maximo) : [] };
    } catch {
      return { medio: f.medio, noticias: [] };
    }
  }));
}
