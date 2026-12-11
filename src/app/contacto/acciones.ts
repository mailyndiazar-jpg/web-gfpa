'use server';
import { headers } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { ESTUDIO } from '@/core/estudio';

type Resultado<T> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Formulario de Contacto. Guarda la consulta en la base de Supabase de la web (tabla consultas_web, ver supabase/consultas_web.sql)
 * y, si está configurado RESEND_API_KEY en Vercel, además avisa por mail a la casilla del estudio.
 */
export async function enviarConsulta(d: { nombre: string; email: string; mensaje: string; sitio?: string }): Promise<Resultado<null>> {
  // Campo trampa: las personas no lo ven; los robots lo completan. Se responde "ok" sin guardar nada.
  if (d.sitio) return { ok: true, data: null };
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) return { ok: false, error: 'El formulario no está disponible ahora. Escribinos por WhatsApp o por mail.' };
  const s = createClient(url, clave, { auth: { persistSession: false } });
  const { data, error } = await s.rpc('enviar_consulta_web', { p_nombre: d.nombre, p_email: d.email, p_mensaje: d.mensaje, p_ip: ip, p_user_agent: h.get('user-agent') });
  if (error) return { ok: false, error: 'No pudimos enviar la consulta. Probá de nuevo o escribinos por WhatsApp.' };
  if (data) return { ok: false, error: data as string };
  await avisarPorMail(d).catch(() => { /* la consulta ya quedó guardada en la base */ });
  return { ok: true, data: null };
}

async function avisarPorMail(d: { nombre: string; email: string; mensaje: string }) {
  const clave = process.env.RESEND_API_KEY;
  if (!clave) return;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONSULTAS_MAIL_DE || 'Web GFPA <onboarding@resend.dev>',
      to: [process.env.CONSULTAS_MAIL_PARA || ESTUDIO.email],
      reply_to: d.email.trim(),
      subject: `Consulta desde la web: ${d.nombre.trim().slice(0, 80)}`,
      text: `Nombre: ${d.nombre.trim()}\nEmail: ${d.email.trim()}\n\n${d.mensaje.trim() || '(sin mensaje)'}\n\nTambién quedó guardada en la base de consultas de la web.`,
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
}
