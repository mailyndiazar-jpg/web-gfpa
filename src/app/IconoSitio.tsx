'use client';
import { useEffect, useRef, useState } from 'react';

/** Ícono (favicon) de un sitio. Si no carga, queda la inicial sobre el color del organismo. */
export default function IconoSitio({ dominio }: { dominio: string }) {
  const [ok, setOk] = useState(true);
  const ref = useRef<HTMLImageElement>(null);
  // Si falló antes de que la página terminara de cargar, el onError ya pasó: se revisa al montar.
  useEffect(() => { const i = ref.current; if (i && i.complete && !i.naturalWidth) setOk(false); }, []);
  if (!ok) return null;
  return <img ref={ref} src={`https://www.google.com/s2/favicons?domain=${dominio}&sz=64`} alt="" onError={() => setOk(false)} />;
}
