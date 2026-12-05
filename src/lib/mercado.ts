import { URL_ACCIONES, URL_DOLARES, URL_MERVAL, URL_MONEDAS, URL_RIESGO_PAIS, elegirAcciones, elegirDolares, elegirMonedas, leerMerval, leerRiesgoPais } from '@/core/inicio/mercado';

const ENCABEZADOS = { 'User-Agent': 'Mozilla/5.0 (compatible; PortalGFPA/1.0)', Accept: 'application/json' };

/** Pide un JSON con caché (segundos). Si la fuente falla devuelve null y esa parte de la página no se muestra. */
async function json(url: string, segundos: number): Promise<unknown> {
  try {
    const r = await fetch(url, { headers: ENCABEZADOS, signal: AbortSignal.timeout(6000), next: { revalidate: segundos } });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

/** Todo lo que muestra la página pública. Cotizaciones cada 10 minutos, mercado cada 5, riesgo país cada hora. */
export async function mercadoDelDia() {
  const [dolares, monedas, riesgo, acciones, merval] = await Promise.all([
    json(URL_DOLARES, 600), json(URL_MONEDAS, 600), json(URL_RIESGO_PAIS, 3600), json(URL_ACCIONES, 300), json(URL_MERVAL, 300),
  ]);
  return {
    dolares: elegirDolares(dolares),
    monedas: elegirMonedas(monedas),
    riesgoPais: leerRiesgoPais(riesgo),
    acciones: elegirAcciones(acciones),
    merval: leerMerval(merval),
  };
}
