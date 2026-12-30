import type { Ventas } from './calculos';

/** Geometría del gráfico de ventas nominales y reales. La usan la pantalla y el informe PDF. */
export const COLOR = { real: '#2563b0', nominal: '#c77a16' };
export type Serie = 'real' | 'nominal';

/** Marcas redondas del eje, entre 3 y 6, que cubren todos los valores. */
export function marcas(min: number, max: number): number[] {
  const bruto = (max - min || max || 1) / 4;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * base).find((p) => p >= bruto)!;
  const desde = Math.max(0, Math.floor(min / paso)), hasta = Math.max(desde + 1, Math.ceil(max / paso));
  return Array.from({ length: hasta - desde + 1 }, (_, i) => (desde + i) * paso);
}

/** Pasa los meses a coordenadas dentro del rectángulo (x, y, ancho, alto). Si falta un mes, la línea se corta. */
export function trazar(r: Ventas, c: { x: number; y: number; ancho: number; alto: number }) {
  const valores = r.filas.flatMap((f) => (f.real === null ? [] : [f.real, f.venta!]));
  const ejes = marcas(Math.min(...valores), Math.max(...valores));
  const min = ejes[0], max = ejes[ejes.length - 1];
  const px = (i: number) => c.x + (c.ancho * (i + 0.5)) / r.filas.length;
  const py = (v: number) => c.y + c.alto * (1 - (v - min) / (max - min));
  const tramos = (k: Serie) => {
    const salida: [number, number][][] = [[]];
    r.filas.forEach((f, i) => {
      const v = k === 'real' ? f.real : f.venta;
      if (v === null) salida.push([]);
      else salida[salida.length - 1].push([px(i), py(v)]);
    });
    return salida.filter((t) => t.length);
  };
  return { ejes: ejes.map((v) => ({ v, y: py(v) })), px, py, lineas: { nominal: tramos('nominal'), real: tramos('real') } };
}
