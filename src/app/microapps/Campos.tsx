'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent } from 'react';
import { formatoCampo, leerPegado, valorCampo } from '@/core/microapps/numeros';

/** Caja de importe: pone los puntos de miles sola y entiende números pegados de Excel o de una factura. */
export function CajaImporte({ texto, cambiar, etiqueta, signo = '$', sufijo, alPegar }: {
  texto: string; cambiar: (t: string) => void; etiqueta?: string; signo?: string; sufijo?: string; alPegar?: (e: ClipboardEvent<HTMLInputElement>) => boolean;
}) {
  const caja = useRef<HTMLInputElement>(null);
  const cursor = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (cursor.current !== null && document.activeElement === caja.current) caja.current?.setSelectionRange(cursor.current, cursor.current);
    cursor.current = null;
  });
  return (
    <div className="ma-caja">
      {!sufijo && <i aria-hidden="true">{signo}</i>}
      <input
        ref={caja} type="text" inputMode="decimal" autoComplete="off" placeholder="0" aria-label={etiqueta} value={texto}
        onChange={(e) => {
          const el = e.target;
          // Al agregar o sacar puntos, el cursor queda junto a la misma cifra.
          const detras = el.value.slice(el.selectionStart ?? el.value.length).replace(/[^\d,]/g, '').length;
          const nuevo = formatoCampo(el.value);
          cambiar(nuevo);
          let i = nuevo.length;
          for (let q = detras; q > 0 && i > 0; i--) if (nuevo[i - 1] !== '.') q--;
          // Antes del punto, no después: así la tecla de borrar saca una cifra.
          if (nuevo[i - 1] === '.') i--;
          cursor.current = i;
        }}
        onPaste={(e) => {
          if (alPegar?.(e)) { e.preventDefault(); return; }
          const t = leerPegado(e.clipboardData.getData('text'));
          if (t !== null) { e.preventDefault(); cambiar(t); }
        }}
      />
      {sufijo && <i aria-hidden="true">{sufijo}</i>}
    </div>
  );
}

export function Importe({ titulo, ayuda, texto, cambiar }: { titulo: string; ayuda?: string; texto: string; cambiar: (t: string) => void }) {
  return <label className="ma-campo"><span>{titulo}</span><CajaImporte texto={texto} cambiar={cambiar} />{ayuda && <small>{ayuda}</small>}</label>;
}

/** Porcentaje editable. "valor" va en tanto por uno. */
export function Porcentaje({ titulo, ayuda, valor, cambiar }: { titulo: string; ayuda?: string; valor: number; cambiar: (v: number) => void }) {
  const escrito = (v: number) => String(Math.round(v * 10_000) / 100).replace('.', ',');
  const [texto, setTexto] = useState(escrito(valor));
  // Si el valor cambia desde afuera (por ejemplo, al restablecer), se vuelve a escribir.
  useEffect(() => { setTexto((t) => (Math.abs((valorCampo(t) ?? 0) / 100 - valor) < 1e-9 ? t : escrito(valor))); }, [valor]);
  return (
    <label className="ma-campo">
      <span>{titulo}</span>
      <CajaImporte texto={texto} sufijo="%" cambiar={(t) => { if ((valorCampo(t) ?? 0) > 500) return; setTexto(t); cambiar((valorCampo(t) ?? 0) / 100); }} />
      {ayuda && <small>{ayuda}</small>}
    </label>
  );
}

export function Opciones<T extends string>({ titulo, nombre, valor, opciones, cambiar, ayuda }: { titulo: string; ayuda?: string; nombre: string; valor: T; opciones: { v: T; texto: string }[]; cambiar: (v: T) => void }) {
  return (
    <fieldset className="ma-campo">
      <legend>{titulo}</legend>
      <div className="ma-opciones">
        {opciones.map((o) => (
          <label key={o.v}><input type="radio" name={nombre} checked={o.v === valor} onChange={() => cambiar(o.v)} /><span>{o.texto}</span></label>
        ))}
      </div>
      {ayuda && <small>{ayuda}</small>}
    </fieldset>
  );
}

export const Vacio = ({ children }: { children: React.ReactNode }) => <div className="ma-vacio">{children}</div>;
export const Ejemplo = ({ usar }: { usar: () => void }) => <button type="button" className="ma-ejemplo" onClick={usar}>Probar con un ejemplo</button>;
