import Link from 'next/link';
import { InfoMercado, PanelAccesos, PanelCotizaciones, datosInicio } from './InfoClientes';
import { CLIENTES_TIPO, CONTACTO, DIAGNOSTICO, ESTUDIO, IMAGENES, MICROAPPS, NOSOTROS, PILARES, PORTADA, SECTORES, SERVICIOS, VIDEOS } from '@/core/estudio';

/*
 * Páginas públicas del estudio (lo que se ve sin haber iniciado sesión), una por pantalla
 * como en la web anterior: Inicio, Nosotros, Servicios y Contacto. Los textos están en src/core/estudio.ts.
 * El acceso al portal Imayiro está en la portada, en el cuadro "Proveedores de servicios" (lleva a imayiro.com.ar).
 */

const fondo = (url: string) => ({ backgroundImage: `linear-gradient(rgba(20,28,45,.72), rgba(20,28,45,.82)), url(${url})` });
const Foto = ({ src }: { src: string }) => <img className="inst-foto" src={src} alt="" loading="lazy" />;
const Parrafos = ({ lista }: { lista: string[] }) => <>{lista.map((p) => <p key={p}>{p}</p>)}</>;

/** Ícono de WhatsApp que abre el chat con el estudio. */
function WhatsApp() {
  return (
    <a className="inst-wa" href={ESTUDIO.whatsapp} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path fill="#fff" d="M32 2C15.4 2 2 15.4 2 32c0 5.3 1.4 10.4 4 14.9L2 62l15.5-4c4.4 2.4 9.4 3.6 14.5 3.6 16.6 0 30-13.4 30-30S48.6 2 32 2z" />
        <path fill="#25d366" d="M32 6.5C17.9 6.5 6.5 17.9 6.5 32c0 4.9 1.4 9.6 4 13.7L8.3 55.6l10.2-2.6c4 2.3 8.6 3.5 13.4 3.5 14.1 0 25.5-11.4 25.5-25.5S46.1 6.5 32 6.5z" />
        <path fill="#fff" d="M45.7 38.6c-.7-.4-4.3-2.1-5-2.4-.7-.2-1.2-.4-1.6.4-.5.7-1.9 2.4-2.3 2.8-.4.5-.8.5-1.6.2-.7-.4-3.1-1.1-5.9-3.6-2.2-1.9-3.6-4.3-4.1-5-.4-.7 0-1.1.3-1.5.3-.3.7-.8 1.1-1.3.4-.4.5-.7.7-1.2.2-.5.1-.9-.1-1.3-.2-.4-1.6-3.9-2.2-5.3-.6-1.4-1.2-1.2-1.6-1.2h-1.4c-.5 0-1.3.2-1.9.9-.7.7-2.5 2.4-2.5 5.9s2.6 6.9 2.9 7.3c.4.5 5.1 7.8 12.3 10.9 1.7.7 3.1 1.2 4.1 1.5 1.7.6 3.3.5 4.6.3 1.4-.2 4.3-1.8 4.9-3.5.6-1.7.6-3.2.4-3.5-.2-.3-.7-.5-1.4-.9z" />
      </svg>
      <span>{CONTACTO.whatsapp}</span>
    </a>
  );
}

/** Encabezado de cada pantalla interna (Nosotros, Servicios). */
function Titulo({ eyebrow, titulo }: { eyebrow: string; titulo: string }) {
  return (
    <section className="inst-titulo">
      <div className="inst-ancho">
        <p className="inst-eyebrow">{eyebrow}</p>
        <h1>{titulo}</h1>
      </div>
    </section>
  );
}

export async function Inicio() {
  const d = await datosInicio();
  return (
    <div className="inst">
      <section className="inst-hero" style={fondo(IMAGENES.fondoInicio)}>
        <div className="inst-ancho hero-grilla">
          <div className="hero-presentacion">
            <p className="inst-eyebrow">{ESTUDIO.lema}</p>
            <h1>{PORTADA.titulo}</h1>
            {PORTADA.parrafos.map((p) => <p key={p} className="inst-bajada">{p}</p>)}
          </div>
          <PanelCotizaciones d={d} />
          <PanelAccesos />
        </div>
      </section>

      <section className="diag-acceso" data-drp-evitar>
        <div className="inst-ancho">
          {[
            { ...DIAGNOSTICO.portada, nombre: DIAGNOSTICO.nombre, ruta: DIAGNOSTICO.ruta, icono: 'M9 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3M9 3h6v3H9zM8.5 13.5l2.5 2.5 4.5-5' },
            { ...MICROAPPS.portada, nombre: MICROAPPS.nombre, ruta: MICROAPPS.ruta, icono: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 6.5h8v3H8zM8.5 13.5h.01M12 13.5h.01M15.5 13.5h.01M8.5 17h.01M12 17h.01M15.5 17h.01' },
          ].map((x) => (
            <div key={x.ruta} className="diag-mitad">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={x.icono} /></svg>
              <div>
                <h2>{x.nombre}</h2>
                <p>{x.texto}</p>
              </div>
              <Link className="btn" href={x.ruta}>{x.boton}</Link>
            </div>
          ))}
        </div>
      </section>

      <InfoMercado d={d} />

      <section className="inst-seccion">
        <div className="inst-ancho">
          <p className="inst-intro">{PORTADA.intro}</p>
          <div className="inst-dos">
            <div className="inst-pilares">
              {PILARES.map((p) => (
                <div key={p.titulo} className="inst-tarjeta"><h3>{p.titulo}</h3><Parrafos lista={p.parrafos} /></div>
              ))}
            </div>
            <div className="inst-videos">
              {VIDEOS.map((v) => (
                <div key={v} className="inst-video">
                  <iframe src={`https://www.youtube-nocookie.com/embed/${v}`} title="Video de GFPA Consultores" loading="lazy" allow="encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="inst-seccion inst-gris">
        <div className="inst-ancho">
          <h2>{SECTORES.titulo}</h2>
          <p>{SECTORES.texto}</p>
          <div className="inst-chips">{SECTORES.lista.map((s) => <span key={s}>{s}</span>)}</div>
        </div>
      </section>

      <section className="inst-seccion inst-contacto">
        <div className="inst-ancho inst-invitacion">
          <div>
            <h2>{PORTADA.contacto.titulo}</h2>
            <p>{PORTADA.contacto.texto}</p>
          </div>
          <Link className="btn inst-btn-claro" href="/contacto">{PORTADA.contacto.boton}</Link>
        </div>
      </section>
    </div>
  );
}

export function Nosotros() {
  return (
    <div className="inst compacto">
      <Titulo eyebrow="Nosotros" titulo={NOSOTROS.titulo} />
      <section className="inst-seccion">
        <div className="inst-ancho inst-dos inst-texto">
          <div>
            <Parrafos lista={NOSOTROS.izquierda} />
            <p><i>{NOSOTROS.firma}</i></p>
            <Foto src={IMAGENES.reunion} />
          </div>
          <div>
            <Parrafos lista={NOSOTROS.derecha} />
            <Foto src={IMAGENES.escritorio} />
          </div>
        </div>
      </section>

      <section className="inst-seccion inst-gris">
        <div className="inst-ancho">
          <h2>{NOSOTROS.servicios.titulo}</h2>
          <div className="inst-grilla inst-grilla-4">
            {NOSOTROS.servicios.lista.map((s) => (
              <div key={s.titulo} className="inst-tarjeta"><h3>{s.titulo}</h3><p>{s.texto}</p></div>
            ))}
          </div>
          <div className="inst-fotos inst-fotos-1"><Foto src={IMAGENES.equipo} /></div>
        </div>
      </section>

      <section className="inst-seccion">
        <div className="inst-ancho">
          <h2>{NOSOTROS.forma.titulo}</h2>
          <div className="inst-dos inst-texto">
            <div>
              <Parrafos lista={NOSOTROS.forma.izquierda} />
              <Foto src={IMAGENES.reunion} />
            </div>
            <div>
              <Parrafos lista={NOSOTROS.forma.derecha} />
              <Foto src={IMAGENES.asesoramiento} />
            </div>
          </div>
        </div>
      </section>

      <section className="inst-seccion inst-contacto">
        <div className="inst-ancho inst-invitacion">
          <h2>{NOSOTROS.contacto.titulo}</h2>
          <Link className="btn inst-btn-claro" href="/contacto">{NOSOTROS.contacto.boton}</Link>
        </div>
      </section>
    </div>
  );
}

export function Servicios() {
  return (
    <div className="inst compacto">
      <Titulo eyebrow="Servicios" titulo={SERVICIOS.titulo} />
      <section className="inst-seccion">
        <div className="inst-ancho">
          <div className="inst-grilla inst-grilla-3">
            {SERVICIOS.lista.map((s) => (
              <div key={s.titulo} className="inst-tarjeta"><h3>{s.titulo}</h3><p>{s.texto}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="inst-seccion inst-gris">
        <div className="inst-ancho">
          <h2>{SERVICIOS.tiposTitulo}</h2>
          <div className="inst-fotos">
            <Foto src={IMAGENES.reunion} />
            <Foto src={IMAGENES.tiposDeCliente} />
          </div>
          <div className="inst-grilla inst-grilla-3">
            {CLIENTES_TIPO.map((c) => (
              <div key={c.titulo} className="inst-tarjeta inst-tipo">
                <h3>{c.titulo}</h3>
                <Parrafos lista={c.parrafos} />
                <ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Íconos simples (trazo) para los datos de contacto. */
const ICONOS = {
  direccion: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  telefono: 'M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  email: 'M3 6h18v12H3zM3 7l9 6 9-6',
};
function Icono({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function Contacto() {
  return (
    <div className="inst compacto">
      <Titulo eyebrow="Contacto" titulo={CONTACTO.titulo} />
      <section className="inst-seccion inst-gris">
        <div className="inst-ancho">
          <div className="inst-contacto-intro">
            <p>{CONTACTO.parrafo1}</p>
            <p>{CONTACTO.parrafo2.antes}<b>{CONTACTO.parrafo2.resaltado}</b>{CONTACTO.parrafo2.despues}</p>
          </div>
          <div className="inst-contacto-pag">
            <div className="inst-contacto-form">
              <h2>{CONTACTO.temasTitulo}</h2>
              <p className="inst-temas-bajada">{CONTACTO.temasBajada}</p>
              <div className="inst-temas">
                {CONTACTO.temas.map((t) => (
                  <a key={t.titulo} className="inst-tema" href={`${ESTUDIO.whatsapp}?text=${encodeURIComponent(t.mensaje)}`} target="_blank" rel="noopener noreferrer">
                    <div><b>{t.titulo}</b><small>{t.texto}</small></div>
                    <span>Consultar <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                  </a>
                ))}
              </div>
            </div>
            <aside className="inst-contacto-datos">
              <h2>{CONTACTO.datosTitulo}</h2>
              <ul className="inst-datos">
                <li><Icono d={ICONOS.direccion} /><div><span>Dirección</span>{ESTUDIO.direccion}</div></li>
                <li><Icono d={ICONOS.telefono} /><div><span>Teléfono / WhatsApp</span><a href={ESTUDIO.whatsapp} target="_blank" rel="noopener noreferrer">{ESTUDIO.telefono}</a></div></li>
                <li><Icono d={ICONOS.email} /><div><span>Email</span><a href={`mailto:${ESTUDIO.email}`}>{ESTUDIO.email}</a></div></li>
              </ul>
              <WhatsApp />
              <p className="inst-respuesta">{CONTACTO.respuesta}</p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
