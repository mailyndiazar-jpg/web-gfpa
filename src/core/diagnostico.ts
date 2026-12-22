import { DIAGNOSTICO, ESTUDIO } from './estudio';

/** Diagnóstico Fiscal: validaciones y mensaje de WhatsApp (sin pantalla). */

export type Respuestas = Record<string, string[]>;
export type Datos = { nombre: string; empresa: string; telefono: string; email: string; comentario: string; acepta: boolean };
export type CampoObligatorio = 'nombre' | 'empresa' | 'telefono' | 'email' | 'acepta';

export const PREGUNTAS = DIAGNOSTICO.pasos.flatMap((p, paso) => p.preguntas.map((q) => ({ ...q, paso })));
export const DATOS_VACIOS: Datos = { nombre: '', empresa: '', telefono: '', email: '', comentario: '', acepta: false };
/** Tope del texto libre, para que el enlace de WhatsApp no quede demasiado largo. */
export const MAX_COMENTARIO = 500;

/** Errores de los datos de contacto, en el orden en que aparecen en la pantalla. */
export function validarDatos(d: Datos): Partial<Record<CampoObligatorio, string>> {
  const e: Partial<Record<CampoObligatorio, string>> = {};
  if (d.nombre.trim().length < 3) e.nombre = 'Escribí tu nombre y apellido.';
  if (d.empresa.trim().length < 2) e.empresa = 'Escribí el nombre de tu empresa o actividad.';
  const digitos = d.telefono.replace(/\D/g, '');
  if (!/^[\d\s()+.\-]+$/.test(d.telefono.trim()) || digitos.length < 8 || digitos.length > 15) e.telefono = 'Escribí un teléfono válido, con código de área.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(d.email.trim())) e.email = 'Revisá el correo: tiene que ser como nombre@ejemplo.com.';
  if (!d.acepta) e.acepta = 'Para continuar necesitamos que aceptes el uso de tus datos.';
  return e;
}

/** Saca medios emojis (quedan al cortar un texto por la mitad): harían fallar encodeURIComponent. */
const limpio = (t: string) => t.replace(/[\uD800-\uDFFF]/gu, '').trim();
const linea = (t: string) => limpio(t).replace(/\s+/g, ' ');

export function mensajeWhatsApp(r: Respuestas, d: Datos): string {
  const situacion = PREGUNTAS.filter((q) => !q.varias).map((q) => `${q.mensaje}: ${(r[q.id] ?? []).join(', ')}`);
  const necesidades = PREGUNTAS.filter((q) => q.varias).flatMap((q) => r[q.id] ?? []).map((n) => `- ${n}`);
  return [
    `Hola ${ESTUDIO.nombre}. Completé el Diagnóstico Fiscal desde su página web y quisiera recibir asesoramiento.`,
    ['MIS DATOS:', `Nombre: ${linea(d.nombre)}`, `Empresa: ${linea(d.empresa)}`, `Teléfono: ${linea(d.telefono)}`, `Email: ${linea(d.email)}`].join('\n'),
    ['MI SITUACIÓN:', ...situacion].join('\n'),
    ['MIS NECESIDADES:', ...necesidades].join('\n'),
    ['COMENTARIOS ADICIONALES:', limpio(d.comentario) || 'Sin comentarios.'].join('\n'),
    'Quedo a disposición para ampliar la información.',
  ].join('\n\n');
}

export const enlaceWhatsApp = (r: Respuestas, d: Datos) => `${ESTUDIO.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp(r, d))}`;
