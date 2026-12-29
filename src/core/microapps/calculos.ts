import { ARCA, RG830, SUELDOS } from './parametros';

/** Cuentas de las MicroApps (sin pantalla). Las tasas van en tanto por uno: 0,20 = 20 %. */

/* ---------- 1. Ventas reales ---------- */
export type Ipc = { mes: string; indice: number }[];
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
