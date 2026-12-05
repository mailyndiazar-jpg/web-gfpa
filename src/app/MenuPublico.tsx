'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ESTUDIO } from '@/core/estudio';

/** Menú de la web. El acceso a Imayiro está en la portada, en "Proveedores de servicios". */
export default function MenuPublico() {
  const ruta = usePathname();
  return (
    <nav className="inst-nav">
      {ESTUDIO.paginas.map((p) => (
        <Link key={p.href} href={p.href} className={ruta === p.href ? 'activa' : undefined}>{p.texto}</Link>
      ))}
    </nav>
  );
}
