'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ESTUDIO, PORTAL } from '@/core/estudio';

/** Menú de la web, con el acceso al portal Imayiro arriba a la derecha. */
export default function MenuPublico() {
  const ruta = usePathname();
  return (
    <nav className="inst-nav">
      {ESTUDIO.paginas.map((p) => (
        <Link key={p.href} href={p.href} className={ruta === p.href ? 'activa' : undefined}>{p.texto}</Link>
      ))}
      <a href={PORTAL.url} className="inst-ingresar inst-imayiro" title="Portal de clientes Imayiro">
        <b>Imayiro</b><span>Portal de clientes</span>
      </a>
    </nav>
  );
}
