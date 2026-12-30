import { jsPDF } from 'jspdf';
import { ESTUDIO, MICROAPPS } from '@/core/estudio';
import { interpretarVentas, semestres, tendenciaReal, type Ventas } from '@/core/microapps/calculos';
import { COLOR, trazar } from '@/core/microapps/grafico';
import { mesCorto, nombreMes, plata, plataCorta } from '@/core/microapps/numeros';
import { conSigno, TENDENCIA } from './Diagnostico';

/** Informe PDF de Ventas Reales, con la marca del estudio. Se arma en el navegador: los datos no se envían. Medidas en mm (A4). */
const MARCA = '#17314c', TEXTO = '#1d2433', GRIS = '#5b6475', BORDE = '#d3dde8', SUAVE = '#eaf1f8', VERDE = '#17663a', ROJO = '#b42318';
const M = 16, ANCHO = 210 - 2 * M;
/** Las letras del PDF no tienen el signo menos tipográfico ni el espacio duro. */
const t = (s: string) => s.replace(/−/g, '-').replace(/\u00a0/g, ' ');

/** El logo es un SVG y jsPDF solo acepta imágenes: se dibuja en un lienzo, con resolución de sobra para imprimir. */
async function logo(): Promise<HTMLCanvasElement | null> {
  const img = new Image();
  img.src = '/logo-gfpa.svg';
  try {
    await img.decode();
    const lienzo = document.createElement('canvas');
    lienzo.width = 1288; lienzo.height = Math.round((1288 * img.naturalHeight) / img.naturalWidth);
    lienzo.getContext('2d')!.drawImage(img, 0, 0, lienzo.width, lienzo.height);
    return lienzo;
  } catch { return null; }
}

export async function crearInforme(r: Ventas, estimados: string[], hoy = new Date()): Promise<jsPDF> {
  const d = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const v = r.variacion!;
  const s = semestres(r), ten = tendenciaReal(r);
  const base = nombreMes(r.filas[r.filas.length - 1].mes).toLowerCase();
  const img = await logo();
  d.setProperties({ title: 'Diagnóstico de ventas reales', author: ESTUDIO.nombre });

  const letra = (tam: number, color = TEXTO, negrita = false) => { d.setFont('helvetica', negrita ? 'bold' : 'normal'); d.setFontSize(tam); d.setTextColor(color); };
  const escribir = (s0: string, x: number, y: number, align: 'left' | 'right' | 'center' = 'left') => { d.text(t(s0), x, y, { align }); };
  /** Escribe un párrafo y devuelve la altura donde termina. */
  const parrafo = (s0: string, x: number, y: number, ancho: number, alto: number) => {
    const l: string[] = d.splitTextToSize(t(s0), ancho);
    l.forEach((r0, i) => d.text(r0, x, y + i * alto));
    return y + l.length * alto;
  };
  const caja = (x: number, y: number, w: number, h: number, relleno: string, borde?: string) => { d.setFillColor(relleno); if (borde) { d.setDrawColor(borde); d.setLineWidth(0.25); } d.roundedRect(x, y, w, h, 1.8, 1.8, borde ? 'FD' : 'F'); };
  const color = (x: number) => (x >= 0 ? VERDE : ROJO);
  const seccion = (s0: string, y: number) => { letra(12.5, MARCA, true); escribir(s0, M, y); };

  const encabezado = () => {
    d.setFillColor(MARCA); d.rect(0, 0, 210, 27, 'F');
    if (img) d.addImage(img, 'PNG', M, 3.5, (20 * img.width) / img.height, 20); else { letra(16, '#ffffff', true); escribir(ESTUDIO.nombre, M, 16); }
    letra(9.5, '#ffffff'); escribir(ESTUDIO.email, 210 - M, 12, 'right'); escribir(ESTUDIO.telefono, 210 - M, 17.5, 'right');
  };

  /* ---- Página 1 ---- */
  encabezado();
  letra(19, MARCA, true); escribir('Diagnóstico de ventas reales', M, 40);
  letra(10, GRIS);
  escribir(`${nombreMes(v.desde)} a ${nombreMes(v.hasta).toLowerCase()} (${r.cargadas} meses), en moneda constante de ${base}`, M, 46.5);
  escribir(`Emitido el ${hoy.toLocaleDateString('es-AR')}`, 210 - M, 46.5, 'right');

  const w = (ANCHO - 4) / 2, periodo = `${mesCorto(v.hasta)} contra ${mesCorto(v.desde)}`;
  ([
    ['Ventas nominales', plata(r.totalNominal), 'Total facturado, en pesos de cada mes', MARCA],
    ['Ventas constantes', plata(r.totalReal), `El mismo total, en pesos de ${base}`, MARCA],
    ['Variación real', conSigno(v.real), `${periodo}, sin inflación`, color(v.real)],
    ['Variación nominal', conSigno(v.nominal), periodo, color(v.nominal)],
  ] as const).forEach(([a, b, c, col], i) => {
    const x = M + (i % 2) * (w + 4), y = 52 + Math.floor(i / 2) * 25;
    caja(x, y, w, 22, '#ffffff', BORDE);
    letra(9.5, TEXTO, true); escribir(a, x + 5, y + 6);
    letra(16, col, true); escribir(b, x + 5, y + 13.3);
    letra(8.5, GRIS); escribir(c, x + 5, y + 18.6);
  });

  const frases = interpretarVentas(r);
  letra(11, TEXTO, true); const l1: string[] = d.splitTextToSize(t(frases[0]), ANCHO - 12);
  letra(10); const l2: string[] = frases.slice(1).flatMap((f) => d.splitTextToSize(t(f), ANCHO - 12) as string[]);
  let y = 104;
  const alto = 13 + l1.length * 5.3 + l2.length * 5;
  caja(M, y, ANCHO, alto, SUAVE);
  letra(10.5, MARCA, true); escribir('Interpretación', M + 6, y + 7);
  letra(11, TEXTO, true); l1.forEach((l, i) => d.text(l, M + 6, y + 13.5 + i * 5.3));
  letra(10); l2.forEach((l, i) => d.text(l, M + 6, y + 13.5 + l1.length * 5.3 + i * 5));
  y += alto + 10;

  seccion('Evolución de ventas nominales y reales', y);
  const leyenda = (x: number, c: string, s0: string) => { d.setDrawColor(c); d.setLineWidth(0.8); d.line(x, y + 5.6, x + 6, y + 5.6); letra(9, GRIS); escribir(s0, x + 8, y + 6.6); };
  leyenda(M, COLOR.nominal, 'Nominales: lo facturado'); leyenda(M + 54, COLOR.real, `Reales: en pesos de ${base}`);
  const c = { x: M + 22, y: y + 12, ancho: ANCHO - 22, alto: 270 - (y + 12) - 8 };
  const g = trazar(r, c);
  for (const e of g.ejes) { d.setDrawColor('#e2e7ee'); d.setLineWidth(0.2); d.line(c.x, e.y, c.x + c.ancho, e.y); letra(8, GRIS); escribir(plataCorta(e.v), c.x - 2, e.y + 1, 'right'); }
  r.filas.forEach((f, i) => { letra(8, GRIS); escribir(mesCorto(f.mes), g.px(i), c.y + c.alto + 5, 'center'); });
  for (const k of ['nominal', 'real'] as const) for (const tramo of g.lineas[k]) {
    d.setDrawColor(COLOR[k]); d.setFillColor(COLOR[k]); d.setLineWidth(0.7); d.setLineCap('round'); d.setLineJoin('round');
    tramo.forEach((p, i) => { if (i) d.line(...tramo[i - 1], ...p); d.circle(p[0], p[1], 0.7, 'F'); });
  }

  /* ---- Página 2 ---- */
  d.addPage(); encabezado();
  y = 39;
  /** Tabla simple: la primera columna a la izquierda y las demás a la derecha. */
  const tabla = (x: number, ancho: number, cab: string[], filas: { celdas: string[]; colores?: string[]; fuerte?: boolean }[]) => {
    const col = (i: number) => (i === 0 ? x + 2 : x + ancho * 0.3 + (ancho * 0.7 * i) / (cab.length - 1) - 2);
    d.setFillColor(SUAVE); d.rect(x, y, ancho, 7, 'F');
    letra(9, MARCA, true); cab.forEach((h, i) => escribir(h, col(i), y + 4.8, i ? 'right' : 'left'));
    y += 7;
    for (const f of filas) {
      f.celdas.forEach((s0, i) => { letra(9.5, f.colores?.[i] || TEXTO, f.fuerte || i === 0); escribir(s0, col(i), y + 4.7, i ? 'right' : 'left'); });
      y += 6.8; d.setDrawColor('#e2e7ee'); d.setLineWidth(0.2); d.line(x, y, x + ancho, y);
    }
  };
  seccion('Primer semestre contra el segundo', y); y += 4;
  if (s) {
    tabla(M, ANCHO, ['Semestre', 'Ventas nominales', 'Ventas reales'], [
      { celdas: [`Primero (${mesCorto(s.primero.desde)} a ${mesCorto(s.primero.hasta)})`, plata(s.primero.nominal), plata(s.primero.real)] },
      { celdas: [`Segundo (${mesCorto(s.segundo.desde)} a ${mesCorto(s.segundo.hasta)})`, plata(s.segundo.nominal), plata(s.segundo.real)] },
      { celdas: ['Variación', conSigno(s.nominal), conSigno(s.real)], colores: ['', color(s.nominal), color(s.real)], fuerte: true },
    ]);
  } else { letra(10, GRIS); escribir('Para comparar los semestres hacen falta los 12 meses, con ventas en el primero.', M, y + 4); y += 6; }
  y += 11;
  seccion('Tendencia', y);
  letra(10); y = parrafo(ten ? `${TENDENCIA[ten.tipo].nombre}. ${TENDENCIA[ten.tipo].texto(ten.mensual)}` : 'Hacen falta al menos 6 meses cargados para ver la tendencia.', M, y + 6.5, ANCHO, 5);
  y += 6;
  seccion('Detalle por mes', y); y += 4;
  tabla(M, ANCHO, ['Mes', 'Ventas nominales', 'Ajuste', 'Ventas reales'], [
    ...r.filas.filter((f) => f.real !== null).map((f) => ({ celdas: [`${nombreMes(f.mes)}${estimados.includes(f.mes) ? ' *' : ''}`, plata(f.venta!), `x ${f.coef.toLocaleString('es-AR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`, plata(f.real!)] })),
    { celdas: ['Total', plata(r.totalNominal), '', plata(r.totalReal)], fuerte: true },
  ]);
  y += 6;
  letra(8.5, GRIS);
  if (estimados.length) y = parrafo(`* La inflación de ${estimados.map((m) => nombreMes(m).toLowerCase()).join(' y ')} todavía no está publicada: es una estimación que repite la última inflación mensual conocida.`, M, y, ANCHO, 4);
  y = parrafo(`Ventas reales: cada venta se ajusta por el IPC nivel general nacional del INDEC hasta ${base}. La tendencia es la recta que mejor ajusta las ventas reales de los meses cargados. Los importes los cargó el usuario y no fueron verificados. ${MICROAPPS.aviso}`, M, y, ANCHO, 4);

  const inv = MICROAPPS.diagnosticoVentas;
  y += 2; caja(M, y, ANCHO, 26, MARCA);
  letra(12, '#ffffff', true); escribir(inv.titulo, M + 6, y + 8);
  letra(9.5, '#ffffff'); parrafo(inv.texto, M + 6, y + 14, ANCHO - 76, 4.6);
  caja(210 - M - 64, y + 8, 58, 10, '#ffffff');
  letra(9, MARCA, true); escribir(inv.boton, 210 - M - 35, y + 14.2, 'center');
  d.link(210 - M - 64, y + 8, 58, 10, { url: enlaceDiagnostico });

  for (let p = 1; p <= 2; p++) {
    d.setPage(p); d.setDrawColor(BORDE); d.setLineWidth(0.25); d.line(M, 283, 210 - M, 283);
    letra(8, GRIS); escribir(`${ESTUDIO.nombre} · ${ESTUDIO.direccion}`, M, 288); escribir(`Página ${p} de 2`, 210 - M, 288, 'right');
  }
  return d;
}

export const enlaceDiagnostico = `${ESTUDIO.whatsapp}?text=${encodeURIComponent(MICROAPPS.diagnosticoVentas.mensaje)}`;
export async function descargarInforme(r: Ventas, estimados: string[]) {
  (await crearInforme(r, estimados)).save(`ventas-reales-${r.filas[r.filas.length - 1].mes}-GFPA.pdf`);
}
