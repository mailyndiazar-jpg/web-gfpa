import { MERCADOS, URL_ACCIONES, URL_DOLARES, URL_MERVAL, URL_RIESGO_PAIS, datoViejo, elegirAcciones, elegirDolares, leerMerval, leerMervalByma, leerRiesgoPais, type Mercado } from '@/core/inicio/mercado';

const ENCABEZADOS = { 'User-Agent': 'Mozilla/5.0 (compatible; PortalGFPA/1.0)', Accept: 'application/json' };

/** Pide un JSON con caché (segundos). Si la fuente falla devuelve null y esa parte de la página no se muestra. */
export async function json(url: string, segundos: number, post = false): Promise<unknown> {
  try {
    const r = await fetch(url, {
      method: post ? 'POST' : 'GET',
      headers: post ? { ...ENCABEZADOS, 'Content-Type': 'application/json' } : ENCABEZADOS,
      body: post ? '{}' : undefined,
      signal: AbortSignal.timeout(6000),
      ...(post ? { cache: 'force-cache' as const } : {}),
      next: { revalidate: segundos },
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

/** Todo lo que muestra la página pública. Dólares cada 10 minutos, mercados y acciones cada 5, riesgo país cada hora. */
export async function mercadoDelDia() {
  const [dolares, riesgo, acciones, mervalByma, ...otros] = await Promise.all([
    json(URL_DOLARES, 600), json(URL_RIESGO_PAIS, 3600), json(URL_ACCIONES, 300), json(URL_MERVAL, 300, true),
    ...MERCADOS.map((x) => (x.url === URL_MERVAL ? Promise.resolve(null) : json(x.url, 300))),
  ]);
  const leido = leerMervalByma(mervalByma);
  const merval = leido && !datoViejo(leido.fecha) ? leido : null;
  const mercados: Mercado[] = MERCADOS.flatMap((x, i) => {
    const r = x.url === URL_MERVAL ? merval : leerMerval(otros[i]);
    return r && !datoViejo(r.fecha) ? [{ nombre: x.nombre, unidad: x.unidad, ...r }] : [];
  });
  return {
    dolares: elegirDolares(dolares),
    mercados,
    riesgoPais: leerRiesgoPais(riesgo),
    acciones: elegirAcciones(acciones),
    merval,
  };
}
