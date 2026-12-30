import Link from 'next/link';
import { MICROAPPS, type IdMicroApp } from '@/core/estudio';
import Menu from './Menu';

const ICONOS: Record<IdMicroApp, string> = {
  'ventas-reales': 'M4 20h16M6 16v-4M11 16V8M16 16V5M4 4v16',
  iva: 'M7 7h10l-3-3M17 17H7l3 3M12 10v4M10 12h4',
  'retencion-ganancias': 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  'costo-salarial': 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.8-4 4-6 8-6s7.2 2 8 6',
  'carga-tributaria': 'M12 3a9 9 0 1 0 9 9h-9zM15.5 3.7A9 9 0 0 1 20.3 8.5h-4.8z',
  'monotributo-o-inscripto': 'M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
};
export const IconoApp = ({ id }: { id: IdMicroApp }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={ICONOS[id]} /></svg>
);

/** En cada MicroApp el aviso ya está debajo del título; en la lista va acá. */
export const Cierre = ({ aviso = false }: { aviso?: boolean }) => (
  <div className="inst-ancho ma-cierre">
    <p><b>{MICROAPPS.consulta}</b><Link className="btn" href="/contacto">Consultanos</Link></p>
    {aviso && <small>* {MICROAPPS.aviso}</small>}
  </div>
);

/** Marco de cada MicroApp: pestañas para pasar de una a otra, título, la calculadora y las aclaraciones. Las aclaraciones van plegadas; los avisos (por ejemplo, un dato que no se pudo actualizar) quedan siempre a la vista. Con cierre={false}, la MicroApp trae su propia invitación a consultar. */
export default function Marco({ id, notas, avisos = [], children, cierre = true }: { id: IdMicroApp; notas: string[]; avisos?: string[]; children: React.ReactNode; cierre?: boolean }) {
  const app = MICROAPPS.lista.find((a) => a.id === id)!;
  return (
    <div className="inst ma">
      <Menu id={id} />
      <div className="inst-ancho ma-app" data-drp-evitar>
        <h1>{app.pregunta}<span aria-hidden="true">*</span></h1>
        <div className="ma-cabeza"><p className="ma-aviso">* {MICROAPPS.aviso}</p><p>{app.texto}</p></div>
        {children}
        {avisos.map((a) => <p key={a} className="ma-respaldo">{a}</p>)}
        <details className="ma-notas"><summary>Cómo se calcula y qué tener en cuenta</summary><ul>{notas.map((n) => <li key={n}>{n}</li>)}</ul></details>
      </div>
      {cierre && <Cierre />}
    </div>
  );
}
export const tituloApp = (id: IdMicroApp) => {
  const a = MICROAPPS.lista.find((x) => x.id === id)!;
  return { title: `${a.nombre} · GFPA Consultores`, description: a.texto };
};
