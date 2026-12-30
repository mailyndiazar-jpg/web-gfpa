/** Lectura y formato de números en pesos, como se escriben en Argentina: 1.234.567,89 */

/** Da formato a lo que se va escribiendo en un campo de importe. */
export function formatoCampo(texto: string): string {
  // El punto del teclado numérico, escrito al final, vale como coma decimal.
  const t = /\.$/.test(texto) && !texto.includes(',') ? `${texto.slice(0, -1)},` : texto;
  const [entero, ...resto] = t.replace(/[^\d,]/g, '').split(',');
  const e = entero.replace(/^0+(?=\d)/, '').slice(0, 13).replace(/\B(?=(\d{3})+$)/g, '.');
  return resto.length ? `${e || '0'},${resto.join('').slice(0, 2)}` : e;
}

/** Valor de un campo ya formateado. null si está vacío. */
export function valorCampo(texto: string): number | null {
  if (!/\d/.test(texto)) return null;
  const v = Number(texto.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(v) ? v : null;
}

/** Un importe pegado (de Excel, un mail o una factura), con coma o punto decimal. Devuelve el texto para el campo, o null si no es un número. */
export function leerPegado(texto: string): string | null {
  const t = texto.replace(/[^\d.,]/g, '');
  if (!/\d/.test(t)) return null;
  const coma = t.lastIndexOf(','), punto = t.lastIndexOf('.');
  const sep = coma > punto ? ',' : '.';
  const pos = Math.max(coma, punto);
  // Es decimal si están los dos signos, o si el único signo aparece una vez y no separa miles (3 cifras detrás).
  const decimal = pos >= 0 && ((coma >= 0 && punto >= 0) || (t.indexOf(sep) === pos && t.length - pos - 1 !== 3));
  const entero = (decimal ? t.slice(0, pos) : t).replace(/\D/g, '');
  const centavos = decimal ? t.slice(pos + 1).replace(/\D/g, '') : '';
  if (!centavos) return formatoCampo(entero);
  return formatoCampo(Number(`${entero || '0'}.${centavos}`).toFixed(2).replace('.', ','));
}

const n = (v: number, d: number) => v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
/** $ 1.234.567 (con centavos si se piden). El signo menos va adelante. */
export const plata = (v: number, decimales = 0) => {
  const s = n(Math.abs(v), decimales);
  return `${v < 0 && /[1-9]/.test(s) ? '−' : ''}$\u00a0${s}`;
};
/** Tanto por uno a porcentaje: 0,205 → 20,5 % */
export const porciento = (v: number, decimales = 1) => {
  const s = n(Math.abs(v) * 100, decimales);
  return `${v < 0 && /[1-9]/.test(s) ? '−' : ''}${s}\u00a0%`;
};

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
/** '2026-11' → 'Noviembre 2026' */
export const nombreMes = (mes: string) => `${MESES[Number(mes.slice(5, 7)) - 1]} ${mes.slice(0, 4)}`;
export const mesCorto = (mes: string) => `${MESES[Number(mes.slice(5, 7)) - 1].slice(0, 3)} ${mes.slice(2, 4)}`;
/** Importe corto para los ejes de un gráfico: 12500000 → $ 12,5 M */
export const plataCorta = (v: number) => {
  const [d, u] = v >= 1e6 ? [1e6, ' M'] : v >= 1e4 ? [1e3, ' mil'] : [1, ''];
  return `$\u00a0${(v / d).toLocaleString('es-AR', { maximumFractionDigits: 2 })}${u.replace(' ', '\u00a0')}`;
};
