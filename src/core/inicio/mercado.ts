/**
 * Información de mercado para la página pública del estudio. Fuentes públicas y gratuitas:
 *  - DolarApi (dolarapi.com): cotizaciones del dólar y de otras monedas.
 *  - ArgentinaDatos (argentinadatos.com): riesgo país.
 *  - Data912 (data912.com): acciones argentinas en BYMA, con demora.
 *  - BYMA Data (open.bymadata.com.ar): índice Merval. Desde el 19/10/2026 lo calcula MSCI ("MSCI Merval");
 *    el S&P Merval dejó de publicarse el 16/10/2026 y por eso Yahoo Finance quedó congelado en ese valor.
 *  - Yahoo Finance: S&P 500, Bitcoin y Ethereum, con demora.
 * Acá solo se leen y ordenan las respuestas; las consultas están en src/lib/mercado.ts.
 */

export const URL_DOLARES = 'https://dolarapi.com/v1/dolares';
export const URL_MONEDAS = 'https://dolarapi.com/v1/cotizaciones';
export const URL_RIESGO_PAIS = 'https://api.argentinadatos.com/v1/finanzas/indices/riesgo-pais/ultimo';
export const URL_ACCIONES = 'https://data912.com/live/arg_stocks';
const yahoo = (simbolo: string) => `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?range=1d&interval=1d`;
/** Índices de BYMA (se pide por POST con cuerpo vacío). Trae MSCI Merval (MMSCI) y MSCI BYMA General (GMSCI). */
export const URL_MERVAL = 'https://open.bymadata.com.ar/vanoms-be-core/rest/api/bymadata/free/index-price';
const SIMBOLO_MERVAL = 'MMSCI';
/** Un dato de mercado más viejo que esto no se muestra (evita que vuelva a quedar un valor congelado). */
export const DIAS_MAXIMOS_SIN_DATO = 5;

/** Mercados que se muestran en la portada, debajo de los dólares (Merval de BYMA; el resto de Yahoo Finance). */
export const MERCADOS: { simbolo: string; nombre: string; unidad: 'usd' | 'puntos'; url: string }[] = [
  { simbolo: 'BTC-USD', nombre: 'Bitcoin', unidad: 'usd', url: yahoo('BTC-USD') },
  { simbolo: 'ETH-USD', nombre: 'Ethereum', unidad: 'usd', url: yahoo('ETH-USD') },
  { simbolo: SIMBOLO_MERVAL, nombre: 'Merval', unidad: 'puntos', url: URL_MERVAL },
  { simbolo: '^GSPC', nombre: 'S&P 500', unidad: 'puntos', url: yahoo('^GSPC') },
];
export interface Mercado { nombre: string; unidad: 'usd' | 'puntos'; valor: number; variacion: number | null; fecha: string | null }

export interface Cotizacion { nombre: string; compra: number | null; venta: number | null; fecha: string | null }
export interface Accion { simbolo: string; nombre: string; precio: number; variacion: number }
export interface Merval { valor: number; variacion: number | null; fecha: string | null }

/** Dólares que se muestran, en este orden (campo "casa" de DolarApi). */
export const DOLARES: { casa: string; nombre: string }[] = [
  { casa: 'oficial', nombre: 'Dólar oficial (BNA)' },
  { casa: 'bolsa', nombre: 'Dólar MEP' },
  { casa: 'blue', nombre: 'Dólar blue' },
];

/** Acciones del panel líder (componen el Merval). */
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

/**
 * Lee el Merval de la respuesta de BYMA. "fecha" queda como día (AAAA-MM-DD), porque BYMA no informa la hora.
 * Antes de la apertura BYMA puede traer precio 0: en ese caso se muestra el cierre anterior, sin variación.
 */
export function leerMervalByma(r: unknown): Merval | null {
  const filas = (r as { data?: { symbol?: string; price?: number; previousClosingPrice?: number; date?: string }[] })?.data;
  const f = Array.isArray(filas) ? filas.find((x) => x.symbol === SIMBOLO_MERVAL) : undefined;
  if (!f) return null;
  const precio = numero(f.price);
  const anterior = numero(f.previousClosingPrice);
  const fecha = texto(f.date);
  if (precio && precio > 0) return { valor: precio, variacion: anterior ? ((precio / anterior) - 1) * 100 : null, fecha };
  return anterior && anterior > 0 ? { valor: anterior, variacion: null, fecha } : null;
}

/** true si la fecha del dato tiene más de DIAS_MAXIMOS_SIN_DATO días (o no se puede leer). */
export function datoViejo(fecha: string | null, ahora = Date.now()): boolean {
  if (!fecha) return false;
  const t = new Date(fecha.length === 10 ? `${fecha}T23:59:59-03:00` : fecha).getTime();
  return !Number.isFinite(t) || ahora - t > DIAS_MAXIMOS_SIN_DATO * 86_400_000;
}

/** Lee el último valor y la variación del día de un gráfico de Yahoo Finance (S&P 500, Bitcoin, Ethereum). */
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
export const dolaresUsd = (v: number) => `US$ ${n(v, v < 1000 ? 2 : 0)}`;
