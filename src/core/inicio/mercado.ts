/**
 * Información de mercado para la página pública del estudio. Fuentes públicas y gratuitas:
 *  - DolarApi (dolarapi.com): cotizaciones del dólar y de otras monedas.
 *  - ArgentinaDatos (argentinadatos.com): riesgo país.
 *  - Data912 (data912.com): acciones argentinas en BYMA, con demora.
 *  - Yahoo Finance: índice S&P Merval, con demora.
 * Acá solo se leen y ordenan las respuestas; las consultas están en src/lib/mercado.ts.
 */

export const URL_DOLARES = 'https://dolarapi.com/v1/dolares';
export const URL_MONEDAS = 'https://dolarapi.com/v1/cotizaciones';
export const URL_RIESGO_PAIS = 'https://api.argentinadatos.com/v1/finanzas/indices/riesgo-pais/ultimo';
export const URL_ACCIONES = 'https://data912.com/live/arg_stocks';
export const URL_MERVAL = 'https://query1.finance.yahoo.com/v8/finance/chart/%5EMERV?range=1d&interval=1d';

export interface Cotizacion { nombre: string; compra: number | null; venta: number | null; fecha: string | null }
export interface Accion { simbolo: string; nombre: string; precio: number; variacion: number }
export interface Merval { valor: number; variacion: number | null; fecha: string | null }

/** Dólares que se muestran, en este orden (campo "casa" de DolarApi). */
export const DOLARES: { casa: string; nombre: string }[] = [
  { casa: 'oficial', nombre: 'Dólar oficial (BNA)' },
  { casa: 'mayorista', nombre: 'Dólar mayorista' },
  { casa: 'bolsa', nombre: 'Dólar MEP' },
  { casa: 'contadoconliqui', nombre: 'Dólar CCL' },
  { casa: 'blue', nombre: 'Dólar blue' },
  { casa: 'tarjeta', nombre: 'Dólar tarjeta' },
  { casa: 'cripto', nombre: 'Dólar cripto' },
];
/** Otras monedas (cotización oficial), por código ISO. */
export const MONEDAS: { moneda: string; nombre: string }[] = [
  { moneda: 'EUR', nombre: 'Euro' },
  { moneda: 'BRL', nombre: 'Real' },
];

/** Acciones del panel líder (componen el S&P Merval). */
export const PANEL_LIDER: Record<string, string> = {
  GGAL: 'Grupo Galicia', YPFD: 'YPF', PAMP: 'Pampa Energía', BMA: 'Banco Macro', BBAR: 'BBVA Argentina', SUPV: 'Supervielle',
  TXAR: 'Ternium Argentina', ALUA: 'Aluar', CEPU: 'Central Puerto', TGSU2: 'TGS', TGNO4: 'TGN', EDN: 'Edenor', TRAN: 'Transener',
  LOMA: 'Loma Negra', CRES: 'Cresud', IRSA: 'IRSA', COME: 'Comercial del Plata', TECO2: 'Telecom', BYMA: 'BYMA', VALO: 'Grupo Valores',
  METR: 'Metrogas', CVH: 'Cablevisión Holding',
};

const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const texto = (v: unknown) => (typeof v === 'string' && v ? v : null);

type FilaDolar = { casa?: string; moneda?: string; compra?: number; venta?: number; fechaActualizacion?: string };

export function elegirDolares(lista: unknown): Cotizacion[] {
  const filas = Array.isArray(lista) ? (lista as FilaDolar[]) : [];
  return DOLARES.flatMap((d) => {
    const f = filas.find((x) => x.casa === d.casa);
    const c = { nombre: d.nombre, compra: numero(f?.compra), venta: numero(f?.venta), fecha: texto(f?.fechaActualizacion) };
    return c.compra === null && c.venta === null ? [] : [c];
  });
}

export function elegirMonedas(lista: unknown): Cotizacion[] {
  const filas = Array.isArray(lista) ? (lista as FilaDolar[]) : [];
  return MONEDAS.flatMap((m) => {
    const f = filas.find((x) => x.moneda === m.moneda && (x.casa ?? 'oficial') === 'oficial');
    const c = { nombre: m.nombre, compra: numero(f?.compra), venta: numero(f?.venta), fecha: texto(f?.fechaActualizacion) };
    return c.compra === null && c.venta === null ? [] : [c];
  });
}

export function leerRiesgoPais(r: unknown): { valor: number; fecha: string | null } | null {
  const o = (r ?? {}) as { valor?: unknown; fecha?: unknown };
  const valor = numero(o.valor);
  return valor === null ? null : { valor, fecha: texto(o.fecha) };
}

/** Acciones del panel líder con precio, ordenadas por variación (de mayor a menor). */
export function elegirAcciones(lista: unknown): Accion[] {
  const filas = Array.isArray(lista) ? (lista as { symbol?: string; c?: number; pct_change?: number }[]) : [];
  return filas
    .filter((f) => f.symbol && PANEL_LIDER[f.symbol] && numero(f.c) && numero(f.pct_change) !== null)
    .map((f) => ({ simbolo: f.symbol!, nombre: PANEL_LIDER[f.symbol!], precio: f.c!, variacion: f.pct_change! }))
    .sort((a, b) => b.variacion - a.variacion);
}

export function leerMerval(r: unknown): Merval | null {
  const meta = (r as { chart?: { result?: { meta?: { regularMarketPrice?: number; chartPreviousClose?: number; previousClose?: number; regularMarketTime?: number } }[] } })?.chart?.result?.[0]?.meta;
  const valor = numero(meta?.regularMarketPrice);
  if (valor === null) return null;
  const anterior = numero(meta?.chartPreviousClose) ?? numero(meta?.previousClose);
  const t = numero(meta?.regularMarketTime);
  return { valor, variacion: anterior ? ((valor / anterior) - 1) * 100 : null, fecha: t ? new Date(t * 1000).toISOString() : null };
}

/** Sitios oficiales con acceso directo. */
/** Accesos directos a organismos oficiales del Estado (portada). */
export const ORGANISMOS = [
  { nombre: 'ARCA', detalle: 'Agencia de Recaudación y Control Aduanero', url: 'https://www.arca.gob.ar', dominio: 'arca.gob.ar', color: '#0d4f8b' },
  { nombre: 'AGIP', detalle: 'Rentas de la Ciudad de Buenos Aires', url: 'https://www.agip.gob.ar', dominio: 'agip.gob.ar', color: '#f4b400' },
  { nombre: 'ARBA', detalle: 'Rentas de la Provincia de Buenos Aires', url: 'https://www.arba.gov.ar', dominio: 'arba.gov.ar', color: '#00a3e0' },
  { nombre: 'ANSES', detalle: 'Administración Nacional de la Seguridad Social', url: 'https://www.anses.gob.ar', dominio: 'anses.gob.ar', color: '#1b4f9c' },
  { nombre: 'IGJ', detalle: 'Inspección General de Justicia', url: 'https://www.argentina.gob.ar/justicia/igj', dominio: 'argentina.gob.ar', color: '#37bbed' },
  { nombre: 'BCRA', detalle: 'Banco Central de la República Argentina', url: 'https://www.bcra.gob.ar', dominio: 'bcra.gob.ar', color: '#0a2d5e' },
  { nombre: 'Banco Nación', detalle: 'Banco de la Nación Argentina', url: 'https://www.bna.com.ar', dominio: 'bna.com.ar', color: '#006a4e' },
];

const n = (v: number, dec: number) => v.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
export const pesos = (v: number | null) => (v === null ? '—' : `$ ${n(v, v < 10 ? 4 : 2)}`);
export const variacion = (v: number | null) => (v === null ? '' : `${v > 0 ? '▲ +' : v < 0 ? '▼ ' : ''}${n(v, 2)} %`);
export const puntos = (v: number) => n(v, 0);
