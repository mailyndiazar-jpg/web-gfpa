/**
 * Información del día: variables del BCRA (API pública de Estadísticas, v4.0, endpoint /monetarias).
 * Se toma el último valor informado de cada variable, con su fecha.
 */
export const URL_BCRA_VARIABLES = 'https://api.bcra.gob.ar/estadisticas/v4.0/monetarias';

export interface Indicador { id: number; nombre: string; valor: number; fecha: string; formato: 'pesos' | 'porcentaje' | 'millones_usd' | 'indice' }

/** Variables que se muestran (idVariable de la API del BCRA), en este orden. */
export const VARIABLES_BCRA: { id: number; nombre: string; formato: Indicador['formato'] }[] = [
  { id: 5, nombre: 'Dólar mayorista de referencia', formato: 'pesos' },
  { id: 4, nombre: 'Dólar minorista (promedio vendedor)', formato: 'pesos' },
  { id: 27, nombre: 'Inflación mensual', formato: 'porcentaje' },
  { id: 28, nombre: 'Inflación interanual', formato: 'porcentaje' },
  { id: 1, nombre: 'Reservas internacionales', formato: 'millones_usd' },
  { id: 31, nombre: 'UVA', formato: 'pesos' },
  { id: 30, nombre: 'CER', formato: 'indice' },
  { id: 40, nombre: 'ICL (alquileres)', formato: 'indice' },
  { id: 7, nombre: 'BADLAR bancos privados (TNA)', formato: 'porcentaje' },
  { id: 44, nombre: 'TAMAR bancos privados (TNA)', formato: 'porcentaje' },
];

interface FilaBcra { idVariable: number; ultFechaInformada?: string; ultValorInformado?: number }

/** Elige las variables del listado de la API del BCRA. Las que no vienen se omiten. */
export function elegirIndicadores(respuesta: { results?: FilaBcra[] }): Indicador[] {
  const porId = new Map((respuesta.results ?? []).map((r) => [r.idVariable, r]));
  return VARIABLES_BCRA.flatMap((v) => {
    const r = porId.get(v.id);
    return r && typeof r.ultValorInformado === 'number' && r.ultFechaInformada ? [{ ...v, valor: r.ultValorInformado, fecha: r.ultFechaInformada }] : [];
  });
}

const num = (v: number, dec: number) => v.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
export function formatoIndicador(i: Indicador): string {
  if (i.formato === 'pesos') return `$ ${num(i.valor, 2)}`;
  if (i.formato === 'porcentaje') return `${num(i.valor, 1)} %`;
  if (i.formato === 'millones_usd') return `US$ ${num(i.valor, 0)} M`;
  return num(i.valor, 4);
}
