'use client';
import { useState } from 'react';
import { enviarConsulta } from './acciones';

/** Formulario de Contacto: Nombre, Email, Mensaje y Enviar, como en la web anterior. */
export default function FormContacto() {
  const [d, setD] = useState({ nombre: '', email: '', mensaje: '', sitio: '' });
  const [estado, setEstado] = useState<'' | 'enviando' | 'ok'>('');
  const [error, setError] = useState('');
  const cambiar = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD({ ...d, [k]: e.target.value });
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setEstado('enviando');
    const r = await enviarConsulta(d);
    const drp = (window as { drp?: { trigger: (k: string, o?: { message?: string }) => void } }).drp;
    if (!r.ok) { setEstado(''); drp?.trigger('alert', { message: 'Revisá los datos del formulario.' }); return setError(r.error); }
    setEstado('ok');
    drp?.trigger('success', { message: '¡Recibimos tu consulta! Te respondemos a la brevedad.' });
  };
  if (estado === 'ok') {
    return <p className="inst-enviado">¡Gracias, {d.nombre.trim().split(' ')[0]}! Recibimos tu consulta y te vamos a responder a la brevedad.</p>;
  }
  return (
    <form className="inst-form" onSubmit={enviar}>
      <label>Nombre *<input value={d.nombre} onChange={cambiar('nombre')} required maxLength={120} autoComplete="name" /></label>
      <label>Email *<input type="email" value={d.email} onChange={cambiar('email')} required maxLength={200} autoComplete="email" /></label>
      <label className="ancho">Mensaje<textarea value={d.mensaje} onChange={cambiar('mensaje')} rows={6} maxLength={5000} /></label>
      <label className="inst-trampa" aria-hidden="true">Sitio web<input value={d.sitio} onChange={cambiar('sitio')} tabIndex={-1} autoComplete="off" /></label>
      <div className="inst-form-pie">
        <button disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviar'}</button>
        <small>* Campos obligatorios</small>
      </div>
      {error && <span className="mal ancho">{error}</span>}
    </form>
  );
}
