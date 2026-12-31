/**
 * Valores que usan las MicroApps y que cambian por norma. Cuando sale una resolución nueva, se edita acá
 * (y la fecha de "vigencia", que se muestra en la pantalla). Las tasas de mercado y la inflación NO van acá:
 * se consultan solas (src/lib/microapps.ts); lo de RESPALDO se usa solamente si la fuente no responde.
 */

/** ARCA: interés resarcitorio y tasa de financiación de los planes de pago (los dos están en 2,75 % mensual). */
export const ARCA = {
  tasaMensual: 0.0275,
  vigencia: 'Resolución 823/2025 del Ministerio de Economía; plan permanente RG 5321/2023 (anexo según RG 5776/2025). Revisado el 31/12/2026.',
  cuotas: [3, 6, 8, 12],
  /** Importe mínimo de cada cuota (RG 5321, art. 9). */
  cuotaMinima: 50_000,
};

/** Régimen general de retención de Ganancias, RG 830, Anexo VIII (texto según RG 5740/2025). */
export const RG830 = {
  vigencia: 'RG 830, Anexo VIII (texto según RG 5740/2025). Revisado el 31/12/2026.',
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
  vigencia: 'Ley 27.541, Ley 23.660, Resolución ANSES 347/2026 y Disposición SRT 12/2026. Tope de aportes de enero de 2027. Revisado el 31/12/2026.',
  /** Aportes del trabajador: jubilación 11 % + PAMI 3 % + obra social 3 %. */
  aportes: 0.17,
  /** Tope de la base para los aportes del trabajador (las contribuciones del empleador no tienen tope). */
  topeAportes: 5_042_685.15,
  contribucionPyme: 0.18,
  contribucionGrande: 0.204,
  obraSocial: 0.06,
  /** Monto mensual por trabajador que no paga contribuciones (en el aguinaldo se resta otra vez por año). */
  detraccion: 7_003.68,
  /** Alícuota de ART de referencia: depende de la actividad y del contrato. */
  art: 0.03,
  /** Suma fija de ART (Fondo Fiduciario de Enfermedades Profesionales) y seguro de vida obligatorio, por mes. */
  artFijo: 2_063,
  seguroVida: 424.62,
};

/** Impuestos sobre la venta (Carga tributaria). Lo que depende de la jurisdicción o de la actividad es una referencia que se puede cambiar en pantalla. */
export const CARGA = {
  vigencia: 'IVA: Ley 23.349. Ingresos Brutos: en CABA, comercio y servicios en general pagan 3 %, o 5 % si superan el tope de facturación (Ley Impositiva 2027, Ley 7020); en Provincia de Buenos Aires, en general, 2,5 % a 5 % según la actividad y la facturación (Ley Impositiva 2026). Ganancias de sociedades: Ley 27.630. Revisado el 31/12/2026.',
  iva: 0.21,
  ivaReducido: 0.105,
  ingresosBrutos: 0.03,
  tasaMunicipal: 0.005,
  /** Primer tramo de la escala de sociedades (sigue 30 % y 35 %), y hasta qué ganancia anual llega. Ejercicios que empiezan en 2027; cambia en enero. */
  ganancias: 0.25,
  gananciasPrimerTramo: 177_751_748.19,
};

/** Monotributo: cuota mensual total (impuesto integrado + jubilación + obra social) y tope de facturación anual. Cambia en febrero y agosto. */
export const MONOTRIBUTO = {
  vigencia: 'categorías de ARCA vigentes desde el 1/8/2026',
  /** Por encima de este precio por unidad, quien vende bienes queda fuera del régimen. */
  precioUnitario: 716_840.77,
  /** Compras y gastos de 12 meses que dejan afuera del régimen, como parte del tope de la categoría K (Ley 24.977, art. 20). */
  limiteCompras: { servicios: 0.4, bienes: 0.8 },
  categorias: [
    { letra: 'A', tope: 12_009_410.45, servicios: 49_527.18, bienes: 49_527.18 },
    { letra: 'B', tope: 17_595_182.74, servicios: 56_379.08, bienes: 56_379.08 },
    { letra: 'C', tope: 24_670_494.31, servicios: 66_020.12, bienes: 64_530.58 },
    { letra: 'D', tope: 30_628_651.43, servicios: 84_612.93, bienes: 82_564.81 },
    { letra: 'E', tope: 36_028_231.33, servicios: 119_811.45, bienes: 108_267.51 },
    { letra: 'F', tope: 45_151_659.41, servicios: 150_784.21, bienes: 129_930.65 },
    { letra: 'G', tope: 53_995_798.87, servicios: 230_312.94, bienes: 158_815.05 },
    { letra: 'H', tope: 81_924_660.37, servicios: 522_706.68, bienes: 317_895.01 },
    { letra: 'I', tope: 91_699_761.9, servicios: 963_747.86, bienes: 474_992.78 },
    { letra: 'J', tope: 105_012_519.2, servicios: 1_167_299.76, bienes: 580_793.69 },
    { letra: 'K', tope: 126_610_838.75, servicios: 1_614_446.04, bienes: 702_103.24 },
  ],
};

/** Autónomos, aporte mensual. Categoría II: servicios desde $ 20.000 y comercio desde $ 25.000 de ingresos anuales, o sea casi todos. Cambia todos los meses. */
export const AUTONOMOS = { vigencia: 'autónomos categoría II, valor vigente desde el 15/12/2026', categoria: 'II', mensual: 114_117.12 };

/** Ganancias de personas humanas, por año, con los valores de julio a diciembre de 2026 (art. 30 y 94). Cambia en enero y julio. */
export const GANANCIAS_PERSONAS = {
  vigencia: 'escala y deducciones de Ganancias de julio a diciembre de 2026',
  gananciaNoImponible: 6_019_671.36,
  deduccionEspecial: 21_068_849.78,
  /** La de empleados en relación de dependencia (art. 30, inc. c, ap. 2). */
  deduccionEspecialEmpleado: 28_894_422.56,
  /** Desde qué ganancia se aplica cada alícuota. */
  escala: [
    { desde: 0, alicuota: 0.05 }, { desde: 2_336_953.69, alicuota: 0.09 }, { desde: 4_673_907.36, alicuota: 0.12 },
    { desde: 7_010_861.05, alicuota: 0.15 }, { desde: 10_516_291.59, alicuota: 0.19 }, { desde: 21_032_583.18, alicuota: 0.23 },
    { desde: 31_548_874.77, alicuota: 0.27 }, { desde: 47_323_312.16, alicuota: 0.31 }, { desde: 70_984_968.25, alicuota: 0.35 },
  ],
};

/** IPC nivel general nacional (INDEC, base dic. 2016 = 100). Tiene prioridad sobre el cálculo con la variación mensual, que viene redondeada. */
export const IPC_RESPALDO: Record<string, number> = {
  '2025-09': 9384.0922, '2025-10': 9603.8623, '2025-11': 9841.3581, '2025-12': 10121.3715, '2026-01': 10413.0309, '2026-02': 10714.6255,
  '2026-03': 11077.0608, '2026-04': 11363.0904, '2026-05': 11607.3937, '2026-06': 11826.4103, '2026-07': 12076.3937, '2026-08': 12276.766,
  '2026-09': 12514.1508, '2026-10': 12785.9321, '2026-11': 12980.68,
};

/** Tasas por si una fuente no responde, y de cuándo son. Plazo fijo: Banco Nación, canal electrónico para empresas, 60 a 89 días. */
export const RESPALDO_FECHA = 'fines de diciembre de 2026';
export const TASAS_RESPALDO = { plazoFijo: 0.2325, fima: 0.1801, spy: 0.187 };
