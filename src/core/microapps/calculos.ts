import { porciento } from './numeros';
import { ARCA, RG830, SUELDOS } from './parametros';

/** Cuentas de las MicroApps (sin pantalla). Las tasas van en tanto por uno: 0,20 = 20 %. */

/* ---------- 1. Ventas reales ---------- */
export type Ipc = { mes: string; indice: number }[];
export const mesSiguiente = (mes: string) => new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 1)).toISOString().slice(0, 7);
/** Último mes terminado, con la hora de Argentina (UTC−3): el 1 de enero ya es diciembre. */
export function ultimoMesCerrado(ahora: Date): string {
  const d = new Date(ahora.getTime() - 3 * 3_600_000);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
}
/** Meses sin inflación publicada que se aceptan estimar. Si faltan más, la fuente está caída: no se inventa. */
const MAX_ESTIMADOS = 2;
/**
 * Los 12 últimos meses terminados. El INDEC publica la inflación de un mes a mediados del siguiente: hasta entonces,
 * ese mes se estima repitiendo la última inflación mensual publicada.
 */
export function ventana12(publicado: Ipc, cerrado: string): { ipc: Ipc; estimados: string[]; mensual: number } {
  const ipc = publicado.filter((m) => m.mes <= cerrado);
  const n = ipc.length;
  const mensual = ipc[n - 1].indice / ipc[n - 2].indice - 1;
  const estimados: string[] = [];
  for (let mes = mesSiguiente(ipc[n - 1].mes); mes <= cerrado && estimados.length < MAX_ESTIMADOS; mes = mesSiguiente(mes)) {
    ipc.push({ mes, indice: ipc[ipc.length - 1].indice * (1 + mensual) });
    estimados.push(mes);
  }
  return { ipc: ipc.slice(-12), estimados, mensual };
}
/** Lleva cada venta a pesos del último mes de la lista: venta × (IPC del último mes ÷ IPC del mes). */
export function ventasReales(ipc: Ipc, ventas: (number | null)[]) {
  const ultimo = ipc[ipc.length - 1].indice;
  const filas = ipc.map((m, i) => {
    const coef = ultimo / m.indice;
    const venta = ventas[i] ?? null;
    return { mes: m.mes, coef, venta, real: venta === null ? null : venta * coef };
  });
  const cargadas = filas.filter((f): f is typeof f & { venta: number; real: number } => f.venta !== null);
  const suma = (k: 'venta' | 'real') => cargadas.reduce((s, f) => s + f[k], 0);
  const a = cargadas[0], b = cargadas[cargadas.length - 1];
  return {
    filas,
    cargadas: cargadas.length,
    totalNominal: suma('venta'),
    totalReal: suma('real'),
    promedioReal: cargadas.length ? suma('real') / cargadas.length : 0,
    mejor: cargadas.length ? cargadas.reduce((m, f) => (f.real > m.real ? f : m)) : null,
    /** Primer mes cargado contra el último. null si falta un mes o el primero es 0. */
    variacion: cargadas.length > 1 && a.venta > 0 ? { desde: a.mes, hasta: b.mes, nominal: b.venta / a.venta - 1, real: b.real / a.real - 1 } : null,
  };
}

export type Ventas = ReturnType<typeof ventasReales>;

/** Diferencias menores a esto se leen como "sin cambios". */
const IGUAL = 0.01;
export type Tendencia = 'alza' | 'baja' | 'estable' | 'irregular';

/** Tendencia de las ventas reales: recta que mejor ajusta los meses cargados. "mensual" es su pendiente sobre el promedio. */
export function tendenciaReal(r: Ventas): { tipo: Tendencia; mensual: number } | null {
  const puntos = r.filas.flatMap((f, x) => (f.real === null ? [] : [{ x, y: f.real }]));
  const n = puntos.length;
  if (n < 6 || r.totalReal <= 0) return null;
  const mx = puntos.reduce((s, p) => s + p.x, 0) / n, my = r.promedioReal;
  const sxx = puntos.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  const pendiente = puntos.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx;
  const total = puntos.reduce((s, p) => s + (p.y - my) ** 2, 0);
  const resto = Math.max(0, total - pendiente ** 2 * sxx);
  const mensual = pendiente / my;
  // Con mucha dispersión alrededor de la recta no se puede hablar de una tendencia.
  const tipo = Math.abs(mensual) < 0.005 ? (Math.sqrt(resto / n) / my > 0.15 ? 'irregular' : 'estable') : 1 - resto / total < 0.3 ? 'irregular' : mensual > 0 ? 'alza' : 'baja';
  return { tipo, mensual };
}

/** Los primeros 6 meses contra los últimos 6. null si falta cargar algún mes. */
export function semestres(r: Ventas) {
  if (r.cargadas < 12) return null;
  const tramo = (a: number) => {
    const f = r.filas.slice(a, a + 6);
    return { desde: f[0].mes, hasta: f[5].mes, nominal: f.reduce((s, x) => s + x.venta!, 0), real: f.reduce((s, x) => s + x.real!, 0) };
  };
  const primero = tramo(0), segundo = tramo(6);
  if (primero.real <= 0) return null;
  return { primero, segundo, nominal: segundo.nominal / primero.nominal - 1, real: segundo.real / primero.real - 1 };
}

const signo = (v: number) => (v > IGUAL ? 1 : v < -IGUAL ? -1 : 0);
/** Lectura en palabras del panel. La primera frase es la conclusión. */
export function interpretarVentas(r: Ventas): string[] {
  const v = r.variacion;
  if (!v) return [];
  const p = (x: number) => porciento(Math.abs(x));
  const real = signo(v.real), nominal = signo(v.nominal);
  const frases = [
    real < 0 && nominal > 0 ? `Aunque la facturación nominal aumentó ${p(v.nominal)}, las ventas perdieron poder adquisitivo frente a la inflación: en términos reales bajaron ${p(v.real)}.`
    : real < 0 ? `La facturación ${nominal < 0 ? `bajó ${p(v.nominal)}` : 'casi no cambió'} en pesos y, al descontar la inflación, la caída real es de ${p(v.real)}.`
    : real > 0 && nominal > 0 ? `Las ventas le ganaron a la inflación: la facturación nominal aumentó ${p(v.nominal)} y, en términos reales, crecieron ${p(v.real)}.`
    : real > 0 ? `En términos reales, las ventas crecieron ${p(v.real)}.`
    : 'Las ventas acompañaron a la inflación: en términos reales casi no cambiaron.',
  ];
  const s = semestres(r);
  if (s) {
    const d = signo(s.real);
    frases.push(d === 0 ? 'Los dos semestres tuvieron ventas reales muy parecidas.' : `En el segundo semestre se vendió ${p(s.real)} ${d > 0 ? 'más' : 'menos'} que en el primero, en moneda constante.`);
    if (d * real < 0) frases.push('Las dos comparaciones dan distinto: la primera mira solo dos meses, y el semestre completo suele ser más representativo.');
  }
  return frases;
}

/* ---------- 2. IVA: invertir o financiar ---------- */
export type Tasas = { plazoFijo: number; fima: number; spy: number; arca: number };
export type Inversion = 'plazoFijo' | 'fima' | 'spy';
export const INVERSIONES: Inversion[] = ['plazoFijo', 'fima', 'spy'];
/** Días de cada renovación del plazo fijo para pasar su tasa a rendimiento anual. */
const DIAS_PLAZO_FIJO = 60;

/** Lo que rinde cada $ 1 en esa cantidad de días. Plazo fijo: interés simple. FIMA: capitaliza a diario. SPY: rendimiento anual llevado a los días. */
export function rinde(inv: Inversion, t: Tasas, dias: number): number {
  if (inv === 'plazoFijo') return (t.plazoFijo * dias) / 365;
  if (inv === 'fima') return (1 + t.fima / 365) ** dias - 1;
  return (1 + t.spy) ** (dias / 365) - 1;
}
/** Rendimiento efectivo en un año, reinvirtiendo lo ganado. */
export function rindeAnual(inv: Inversion, t: Tasas): number {
  return inv === 'plazoFijo' ? (1 + rinde(inv, t, DIAS_PLAZO_FIJO)) ** (365 / DIAS_PLAZO_FIJO) - 1 : rinde(inv, t, 365);
}
export const costoAnualArca = (t: Tasas) => (1 + t.arca) ** 12 - 1;

/** Cuota fija mensual (sistema francés), como en los planes de ARCA. */
export const cuotaPlan = (monto: number, i: number, n: number) => (i === 0 ? monto / n : (monto * i) / (1 - (1 + i) ** -n));

/** Con IVA diferido (micro y pequeñas empresas con Certificado MiPyME) esos días no tienen interés: el pago vence dos meses después. */
export function invertirOFinanciar(monto: number, dias: number, cuotas: number, t: Tasas, diferido: boolean) {
  const interesMora = diferido ? 0 : monto * t.arca * (dias / 30);
  const cuota = cuotaPlan(monto, t.arca, cuotas);
  return {
    interesMora,
    cuota,
    interesPlan: cuota * cuotas - monto,
    inversiones: INVERSIONES.map((inv) => {
      const gana = monto * rinde(inv, t, dias);
      const anual = rindeAnual(inv, t);
      const r = (1 + anual) ** (1 / 12) - 1;
      // Se invierte todo el monto y cada mes se saca de ahí la cuota: lo que queda (o falta) al pagar la última.
      const factor = (1 + r) ** cuotas;
      const resultadoPlan = monto * factor - (r === 0 ? cuota * cuotas : (cuota * (factor - 1)) / r);
      return { inv, gana, neto: gana - interesMora, anual, resultadoPlan };
    }),
  };
}

/* ---------- 3. Retención RG 830 ---------- */
export type Concepto = keyof typeof RG830.conceptos;
export type Condicion = 'inscripto' | 'persona' | 'sociedad' | 'monotributo';

/**
 * Inscriptos: (pagos del mes − mínimo no sujeto) × alícuota − retenciones ya hechas en el mes.
 * No inscriptos: pago × alícuota, sin mínimo no sujeto. Montos sin IVA.
 */
export function retencionRg830(p: { neto: number; concepto: Concepto; condicion: Condicion; pagosPrevios?: number; retenidoPrevio?: number }) {
  const c = RG830.conceptos[p.concepto];
  if (p.condicion === 'monotributo') return { base: 0, minimo: 0, alicuota: 0, calculada: 0, retencion: 0, motivo: 'monotributo' as const };
  const inscripto = p.condicion === 'inscripto';
  const previos = inscripto ? p.pagosPrevios ?? 0 : 0;
  const minimo = inscripto ? c.minimo : 0;
  const alicuota = p.condicion === 'inscripto' ? c.inscripto : c.noInscripto[p.condicion];
  const base = Math.max(0, p.neto + previos - minimo);
  const calculada = Math.max(0, base * alicuota - (inscripto ? p.retenidoPrevio ?? 0 : 0));
  const piso = inscripto ? RG830.retencionMinima : c.retencionMinimaNoInscripto;
  const motivo = base === 0 ? ('minimo' as const) : calculada < piso ? ('piso' as const) : null;
  return { base, minimo, alicuota, calculada, retencion: motivo ? 0 : Math.round(calculada * 100) / 100, motivo };
}

/* ---------- 4. Costo salarial ---------- */
/** Sueldo bruto a partir del sueldo en mano. Los aportes del trabajador se calculan hasta el tope. */
export function brutoDesdeNeto(neto: number, sindicato = 0): number {
  const bruto = neto / (1 - SUELDOS.aportes - sindicato);
  return bruto <= SUELDOS.topeAportes ? bruto : (neto + SUELDOS.aportes * SUELDOS.topeAportes) / (1 - sindicato);
}

export function costoSalarial(p: { neto: number; pyme: boolean; art?: number; sindicato?: number }) {
  const S = SUELDOS;
  const art = p.art ?? S.art, sindicato = p.sindicato ?? 0;
  const bruto = brutoDesdeNeto(p.neto, sindicato);
  const aportes = S.aportes * Math.min(bruto, S.topeAportes);
  const contribuciones = Math.max(0, bruto - S.detraccion) * (p.pyme ? S.contribucionPyme : S.contribucionGrande);
  const obraSocial = bruto * S.obraSocial;
  const artTotal = bruto * art + S.artFijo;
  const mensual = bruto + contribuciones + obraSocial + artTotal + S.seguroVida;
  // Aguinaldo: un sueldo por año con las mismas cargas (sin las sumas fijas), repartido en 12 meses.
  const aguinaldo = (bruto + contribuciones + obraSocial + bruto * art) / 12;
  const total = mensual + aguinaldo;
  return { bruto, aportes, sindicato: bruto * sindicato, contribuciones, obraSocial, art: artTotal, seguroVida: S.seguroVida, mensual, aguinaldo, total, anual: total * 12, porPeso: p.neto > 0 ? total / p.neto : 0 };
}

export const tasasIniciales = (t: Omit<Tasas, 'arca'>): Tasas => ({ ...t, arca: ARCA.tasaMensual });
