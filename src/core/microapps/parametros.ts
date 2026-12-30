/**
 * Valores que usan las MicroApps y que cambian por norma. Cuando sale una resolución nueva, se edita acá
 * (y la fecha de "vigencia", que se muestra en la pantalla). Las tasas de mercado y la inflación NO van acá:
 * se consultan solas (src/lib/microapps.ts); lo de RESPALDO se usa solamente si la fuente no responde.
 */

/** ARCA: interés resarcitorio y tasa de financiación de los planes de pago (los dos están en 2,75 % mensual). */
export const ARCA = {
  tasaMensual: 0.0275,
  vigencia: 'Resolución 823/2025 del Ministerio de Economía; plan permanente RG 5321/2023. Revisado el 30/12/2026.',
  cuotas: [3, 6, 8, 12],
};

/** Régimen general de retención de Ganancias, RG 830, Anexo VIII (texto según RG 4525/2019 y RG 5423/2023). */
export const RG830 = {
  vigencia: 'RG 830, Anexo VIII (texto según RG 5423/2023; importes de la RG 4525/2019). Revisado el 30/12/2026.',
  /** Por debajo de este importe no se practica la retención. */
  retencionMinima: 240,
  conceptos: {
    bienes: { nombre: 'Compra de bienes', codigo: 78, inscripto: 0.02, minimo: 224_000, noInscripto: { persona: 0.1, sociedad: 0.1 }, retencionMinimaNoInscripto: 240 },
    servicios: { nombre: 'Servicios', codigo: 94, inscripto: 0.02, minimo: 67_170, noInscripto: { persona: 0.28, sociedad: 0.25 }, retencionMinimaNoInscripto: 240 },
    alquileres: { nombre: 'Alquiler de inmuebles', codigo: 31, inscripto: 0.06, minimo: 11_200, noInscripto: { persona: 0.28, sociedad: 0.25 }, retencionMinimaNoInscripto: 1_020 },
  },
} as const;

/** Costo laboral: aportes, contribuciones y sumas fijas por trabajador. */
export const SUELDOS = {
  vigencia: 'Ley 27.541, Ley 23.660 y Resolución ANSES 327/2026. Valores de diciembre de 2026.',
  /** Aportes del trabajador: jubilación 11 % + PAMI 3 % + obra social 3 %. */
  aportes: 0.17,
  /** Tope de la base para los aportes del trabajador (las contribuciones del empleador no tienen tope). */
  topeAportes: 4_967_183.95,
  contribucionPyme: 0.18,
  contribucionGrande: 0.204,
  obraSocial: 0.06,
  /** Monto mensual por trabajador que no paga contribuciones (en el aguinaldo se resta otra vez por año). */
  detraccion: 7_003.68,
  /** Alícuota de ART de referencia: depende de la actividad y del contrato. */
  art: 0.03,
  /** Suma fija de ART (Fondo Fiduciario de Enfermedades Profesionales) y seguro de vida obligatorio, por mes. */
  artFijo: 2_010,
  seguroVida: 424.62,
};

/** IPC nivel general nacional (INDEC, base dic. 2016 = 100). Noviembre: octubre actualizado por la variación mensual publicada. */
export const IPC_RESPALDO: Record<string, number> = {
  '2025-09': 9384.0922, '2025-10': 9603.8623, '2025-11': 9841.3581, '2025-12': 10121.3715, '2026-01': 10413.0309, '2026-02': 10714.6255,
  '2026-03': 11077.0608, '2026-04': 11363.0904, '2026-05': 11607.3937, '2026-06': 11826.4103, '2026-07': 12076.3937, '2026-08': 12276.766,
  '2026-09': 12514.1508, '2026-10': 12785.9321, '2026-11': 12977.7211,
};

/** Tasas por si una fuente no responde, y de cuándo son. Plazo fijo: Banco Nación, canal electrónico para empresas, 60 a 89 días. */
export const RESPALDO_FECHA = 'fines de diciembre de 2026';
export const TASAS_RESPALDO = { plazoFijo: 0.2325, fima: 0.1801, spy: 0.187 };
