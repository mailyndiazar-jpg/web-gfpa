'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { MICROAPPS, type IdMicroApp } from '@/core/estudio';

/** Pestañas de las MicroApps. En el celular se deslizan: la que está abierta queda a la vista. */
export default function Menu({ id }: { id: IdMicroApp }) {
  const barra = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = barra.current, a = b?.querySelector<HTMLElement>('[aria-current]');
    if (b && a) b.scrollLeft = a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2;
  }, [id]);
  return (
    <nav className="ma-menu" aria-label="MicroApps">
      <div className="inst-ancho" ref={barra}>
        <Link href={MICROAPPS.ruta}>Todas</Link>
        {MICROAPPS.lista.map((a) => <Link key={a.id} href={`${MICROAPPS.ruta}/${a.id}`} aria-current={a.id === id ? 'page' : undefined}>{a.nombre}</Link>)}
      </div>
    </nav>
  );
}
