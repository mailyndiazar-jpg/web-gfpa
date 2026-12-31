import { IPC_RESPALDO, TASAS_RESPALDO } from '@/core/microapps/parametros';
import { mesSiguiente, type Ipc } from '@/core/microapps/calculos';
import { URL_DOLARES } from '@/core/inicio/mercado';
import { json } from './mercado';

/*
 * Datos que las MicroApps toman solos de internet:
 *  - IPC: índice del INDEC (datos.gob.ar). Si ahí todavía no está el último mes, se completa con la variación mensual (ArgentinaDatos).
 *  - Plazo fijo: TNA para empresas (canal electrónico) a 60 días, de la página de tasas de Banco Nación.
 *  - FIMA: valor de cuotaparte de Fima Premium Clase A, el fondo de rescate inmediato (CAFCI, vía ArgentinaDatos).
 *  - SPY: rendimiento en pesos de los últimos 12 meses: precio con dividendos (Yahoo Finance) × dólar MEP.
 * Si una fuente falla se usa el valor de respaldo, y la pantalla lo avisa.
 */
const URL_IPC = 'https://apis.datos.gob.ar/series/api/series/?ids=148.3_INIVELNAL_DICI_M_26&last=24&format=json';
const ARG = 'https://api.argentinadatos.com/v1';
const URL_SPY = 'https://query1.finance.yahoo.com/v8/finance/chart/SPY?range=1y&interval=1d';
const URL_BNA = 'https://www.bna.com.ar/Home/InformacionAlUsuarioFinanciero';
const HORA = 3600;
const DIA_MS = 86_400_000;

const positivo = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;

/** Los meses con inflación publicada (dos años). Cuáles 12 se muestran lo decide ventana12, según la fecha. */
export async function ipcPublicado(): Promise<{ ipc: Ipc; respaldo: boolean }> {
  const [indec, variaciones] = await Promise.all([json(URL_IPC, HORA), json(`${ARG}/finanzas/indices/inflacion`, HORA)]);
  const mapa = new Map(Object.entries(IPC_RESPALDO));
  const filas = (indec as { data?: [string, number][] } | null)?.data;
  if (Array.isArray(filas)) for (const [f, v] of filas) if (typeof f === 'string' && positivo(v)) mapa.set(f.slice(0, 7), v);
  if (Array.isArray(variaciones)) {
    const oficiales = new Set(Array.isArray(filas) ? filas.map(([f]) => String(f).slice(0, 7)) : []);
    for (const x of variaciones as { fecha?: string; valor?: number }[]) {
      const mes = String(x.fecha).slice(0, 7);
      if (oficiales.has(mes) || mes in IPC_RESPALDO || typeof x.valor !== 'number') continue;
      const previo = [...mapa.keys()].find((m) => mesSiguiente(m) === mes);
      if (previo) mapa.set(mes, mapa.get(previo)! * (1 + x.valor / 100));
    }
  }
  const ipc = [...mapa].map(([mes, indice]) => ({ mes, indice })).sort((a, b) => (a.mes < b.mes ? -1 : 1)).slice(-24);
  return { ipc, respaldo: !Array.isArray(variaciones) && !Array.isArray(filas) };
}

/**
 * TNA a 60 días de la tabla "Depósitos a plazo fijo en pesos" de Banco Nación. Columnas: sucursal, personas y empresas, cada una con TNA y TEA.
 * Si la tabla cambia de forma devuelve null, y se usa el respaldo en vez de una tasa equivocada.
 */
export function leerPlazoFijoBna(html: string): number | null {
  const tabla = html.split(/<table/i).find((t) => /PLAZO FIJO EN PESOS/i.test(t) && /de\s+60\s+a\s+89/i.test(t))?.split(/<\/table>/i)[0];
  if (!tabla) return null;
  const sucursal = tabla.search(/por Sucursal/i), personas = tabla.search(/Personas Humanas/i), empresas = tabla.search(/Naci[oó]n Empresa/i);
  if (sucursal < 0 || personas < sucursal || empresas < personas) return null;
  const fila = tabla.split(/<tr/i).find((f) => />\s*de\s+60\s+a\s+89\s*</i.test(f)) ?? '';
  const tasas = [...fila.matchAll(/>\s*(\d{1,3}(?:,\d+)?)\s*%/g)].map((m) => Number(m[1].replace(',', '.')) / 100);
  const v = tasas[4];
  return tasas.length === 6 && positivo(v) && v < 3 ? v : null;
}

async function plazoFijo(): Promise<number | null> {
  try {
    const r = await fetch(URL_BNA, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortalGFPA/1.0)', Accept: 'text/html' }, signal: AbortSignal.timeout(6000), next: { revalidate: HORA } });
    return r.ok ? leerPlazoFijoBna(await r.text()) : null;
  } catch {
    return null;
  }
}

type Fondo = { fondo?: string; fecha?: string; vcp?: number };
const fima = (r: unknown) => (Array.isArray(r) ? (r as Fondo[]).find((x) => x.fondo === 'Fima Premium - Clase A' && x.fecha && positivo(x.vcp)) : undefined);

/** TNA de los últimos 30 días de Fima Premium. Los fines de semana no hay dato: se prueba con los días anteriores. */
async function tasaFima(): Promise<number | null> {
  const hoy = fima(await json(`${ARG}/finanzas/fci/mercadoDinero/ultimo`, HORA));
  if (!hoy) return null;
  const fin = Date.parse(`${hoy.fecha}T00:00:00Z`);
  for (let atras = 30; atras < 37; atras++) {
    const antes = fima(await json(`${ARG}/finanzas/fci/mercadoDinero/${new Date(fin - atras * DIA_MS).toISOString().slice(0, 10).replaceAll('-', '/')}`, 24 * HORA));
    const dias = antes ? (fin - Date.parse(`${antes.fecha}T00:00:00Z`)) / DIA_MS : 0;
    if (antes && dias > 0) {
      const tna = ((hoy.vcp! / antes.vcp! - 1) / dias) * 365;
      return tna > 0 && tna < 3 ? tna : null;
    }
  }
  return null;
}

async function rendimientoSpy(): Promise<number | null> {
  const [spy, dolares] = await Promise.all([json(URL_SPY, HORA), json(URL_DOLARES, 600)]);
  const g = (spy as { chart?: { result?: { timestamp?: number[]; indicators?: { adjclose?: { adjclose?: (number | null)[] }[] } }[] } } | null)?.chart?.result?.[0];
  const cierres = g?.indicators?.adjclose?.[0]?.adjclose ?? [];
  const i = cierres.findIndex(positivo);
  const inicio = cierres[i], fin = [...cierres].reverse().find(positivo);
  const desde = g?.timestamp?.[i];
  const mepHoy = Array.isArray(dolares) ? (dolares as { casa?: string; venta?: number }[]).find((d) => d.casa === 'bolsa')?.venta : undefined;
  if (!positivo(inicio) || !positivo(fin) || !positivo(desde) || !positivo(mepHoy)) return null;
  const antes = (await json(`${ARG}/cotizaciones/dolares/bolsa/${new Date(desde * 1000).toISOString().slice(0, 10).replaceAll('-', '/')}`, 24 * HORA)) as { venta?: number } | null;
  if (!positivo(antes?.venta)) return null;
  return (fin / inicio) * (mepHoy / antes.venta) - 1;
}

/** Tasas de mercado, en tanto por uno. "respaldo" lista las que no se pudieron actualizar. */
export async function tasasDelDia() {
  const [pf, fi, sp] = await Promise.all([plazoFijo(), tasaFima(), rendimientoSpy()]);
  const redondeo = (v: number) => Math.round(v * 10_000) / 10_000;
  return {
    tasas: { plazoFijo: redondeo(pf ?? TASAS_RESPALDO.plazoFijo), fima: redondeo(fi ?? TASAS_RESPALDO.fima), spy: redondeo(sp ?? TASAS_RESPALDO.spy) },
    respaldo: [pf === null && 'plazo fijo', fi === null && 'FIMA', sp === null && 'SPY'].filter((x): x is string => !!x),
  };
}
