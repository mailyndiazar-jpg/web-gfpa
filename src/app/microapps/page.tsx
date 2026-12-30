import Link from 'next/link';
import { MICROAPPS } from '@/core/estudio';
import { Cierre, IconoApp } from './Marco';

export const metadata = { title: 'MicroApps para empresas · GFPA Consultores', description: MICROAPPS.portada.texto };

export default function Pagina() {
  return (
    <div className="inst ma">
      <section className="inst-titulo">
        <div className="inst-ancho">
          <p className="inst-eyebrow">{MICROAPPS.nombre}</p>
          <h1>{MICROAPPS.titulo}<span aria-hidden="true">*</span></h1>
          <p>{MICROAPPS.bajada}</p>
        </div>
      </section>
      <div className="inst-ancho ma-tarjetas" data-drp-evitar>
        {MICROAPPS.lista.map((a) => (
          <Link key={a.id} className="ma-tarjeta" href={`${MICROAPPS.ruta}/${a.id}`}>
            <IconoApp id={a.id} />
            <div><h2>{a.nombre}</h2><b>{a.pregunta}</b><p>{a.texto}</p></div>
          </Link>
        ))}
      </div>
      <Cierre aviso />
    </div>
  );
}
