import { ESTUDIO, PRIVACIDAD } from '@/core/estudio';

export const metadata = { title: 'Política de privacidad · GFPA Consultores' };

/** Pone en negrita lo que está antes de "::" y enlaza el correo del estudio. */
function Texto({ t }: { t: string }) {
  const i = t.replace(':::', '_::').indexOf('::');
  const partes = t.slice(i < 0 ? 0 : i + 2).split(ESTUDIO.email);
  return (
    <>
      {i > 0 && <><b>{t.slice(0, i)}</b> </>}
      {partes.map((p, n) => <span key={n}>{n > 0 && <a href={`mailto:${ESTUDIO.email}`}>{ESTUDIO.email}</a>}{p}</span>)}
    </>
  );
}

export default function Pagina() {
  return (
    <div className="inst">
      <section className="inst-titulo"><div className="inst-ancho"><h1>{PRIVACIDAD.titulo}</h1></div></section>
      <section className="inst-seccion legal">
        <div className="inst-ancho">
          <p className="legal-fecha">Última actualización: {PRIVACIDAD.actualizacion}</p>
          <p className="legal-intro">{PRIVACIDAD.intro}</p>
          {PRIVACIDAD.secciones.map((s) => (
            <div key={s.titulo}>
              <h2>{s.titulo}</h2>
              {s.parrafos.map((p) => <p key={p}><Texto t={p} /></p>)}
              {s.lista && <ul>{s.lista.map((x) => <li key={x}><Texto t={x} /></li>)}</ul>}
              {s.cierre && <p>{s.cierre}</p>}
              {s.leyenda && <p className="legal-leyenda">{s.leyenda}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
