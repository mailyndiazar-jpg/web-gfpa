import { ORGANISMOS, pesos, puntos, variacion, type Cotizacion } from '@/core/inicio/mercado';
import { formatoIndicador, type Indicador } from '@/core/inicio/indicadores';
import { indicadoresDelDia, titularesEconomia } from '@/lib/inicio';
import { mercadoDelDia } from '@/lib/mercado';
import { PROVEEDORES } from '@/core/estudio';
import IconoSitio from './IconoSitio';

/*
 * Información de interés para clientes en la página de Inicio pública.
 *  - Al lado de la presentación (parte azul): cotizaciones e índices, y accesos directos.
 *  - Debajo: mercado de acciones y titulares de economía.
 * Cada bloque se oculta si su fuente no responde.
 */

const TZ = 'America/Argentina/Buenos_Aires';
const hora = (iso: string | null) => (iso ? new Date(iso).toLocaleString('es-AR', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
const dia = (f: string | null) => (f ? new Date(`${f.slice(0, 10)}T12:00:00Z`).toLocaleDateString('es-AR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
const signo = (v: number | null) => (v === null ? '' : v > 0 ? 'sube' : v < 0 ? 'baja' : '');

/** Indicadores del BCRA que se muestran al público (sin los dólares, que ya están en Cotizaciones). */
const INDICES_PUBLICOS = [27, 28, 31, 30, 40, 7, 44, 1];
/** Nombres cortos para la columna angosta (el nombre completo queda al pasar el mouse). */
const CORTO: Record<number, string> = {
  27: 'Inflación mensual', 28: 'Inflación interanual', 31: 'UVA', 30: 'CER',
  40: 'ICL (alquileres)', 7: 'BADLAR', 44: 'TAMAR', 1: 'Reservas BCRA',
};

export async function datosInicio() {
  const [m, bcra, titulares] = await Promise.all([mercadoDelDia(), indicadoresDelDia(), titularesEconomia()]);
  const indices: Indicador[] = INDICES_PUBLICOS.flatMap((id) => bcra?.filter((i) => i.id === id) ?? []);
  return { m, indices, medios: titulares.filter((t) => t.noticias.length) };
}
type Datos = Awaited<ReturnType<typeof datosInicio>>;

const Fila = ({ c }: { c: Cotizacion }) => (
  <li title={`Compra ${pesos(c.compra)} · Venta ${pesos(c.venta)}${c.fecha ? ` · ${hora(c.fecha)}` : ''}`}>
    <span>{c.nombre}</span>
    <b>{pesos(c.venta)}</b>
  </li>
);

/** Columna de la presentación: cotizaciones e índices (1/4 de la pantalla). */
export function PanelCotizaciones({ d }: { d: Datos }) {
  const { m, indices } = d;
  const fechas = [...m.dolares, ...m.monedas].map((c) => c.fecha).filter((f): f is string => !!f).sort();
  const ultima = fechas.length ? fechas[fechas.length - 1] : null;
  const hayCotizaciones = m.dolares.length + m.monedas.length > 0;
  const hayIndices = indices.length > 0 || !!m.riesgoPais;
  if (!hayCotizaciones && !hayIndices) return null;
  return (
    <aside className="hero-panel">
      {hayCotizaciones && (
        <>
          <h3>Cotizaciones <small>venta{ultima ? ` · ${hora(ultima)}` : ''}</small></h3>
          <ul className="hero-lista">
            {m.dolares.map((c) => <Fila key={c.nombre} c={c} />)}
            {m.monedas.map((c) => <Fila key={c.nombre} c={c} />)}
          </ul>
        </>
      )}
      {hayIndices && (
        <>
          <h3>Índices financieros</h3>
          <ul className="hero-lista">
            {m.riesgoPais && <li title={`Riesgo país · ${dia(m.riesgoPais.fecha)}`}><span>Riesgo país</span><b>{puntos(m.riesgoPais.valor)} pb</b></li>}
            {indices.map((i) => (
              <li key={i.id} title={`${i.nombre} · ${dia(i.fecha)}`}>
                <span>{CORTO[i.id] ?? i.nombre}</span>
                <b>{formatoIndicador(i)}</b>
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  );
}

/** Columna de la presentación (1/4 de la pantalla): organismos oficiales y proveedores de servicios. */
export function PanelAccesos() {
  return (
    <div className="hero-columna">
      <aside className="hero-panel">
        <h3>Organismos oficiales</h3>
        <div className="hero-accesos">
          {ORGANISMOS.map((e) => (
            <a key={e.nombre} href={e.url} target="_blank" rel="noopener noreferrer" className="hero-acceso" title={e.detalle}>
              <span className="info-icono" style={{ background: e.color }}>
                {e.nombre.slice(0, 1)}
                <IconoSitio dominio={e.dominio} />
              </span>
              <span><b>{e.nombre}</b><small>{e.detalle}</small></span>
            </a>
          ))}
        </div>
      </aside>
      <aside className="hero-panel">
        <h3>Proveedores de servicios</h3>
        <div className="hero-accesos">
          {PROVEEDORES.map((p) => (
            <a key={p.nombre} href={p.url} target="_blank" rel="noopener noreferrer" className="hero-acceso hero-proveedor">
              <img src={p.logo} alt={`Logo de ${p.nombre}`} />
              <span><b>{p.nombre}</b><small>{p.detalle}</small></span>
            </a>
          ))}
        </div>
      </aside>
    </div>
  );
}

/** Debajo de la presentación: mercado de acciones y titulares de economía. */
export function InfoMercado({ d }: { d: Datos }) {
  const { m, medios } = d;
  const hayMercado = !!m.merval || m.acciones.length > 0;
  return (
    <section className="inst-seccion info">
      <div className="inst-ancho">
        <p className="inst-eyebrow oscuro">Información para nuestros clientes</p>
        <h2>El día en el mercado</h2>

        {hayMercado && (
          <div className="info-bloque">
            <h3>Mercado de acciones</h3>
            <div className="info-mercado">
              {m.merval && (
                <div className="info-tile info-merval">
                  <span className="info-nombre">S&amp;P Merval</span>
                  <b className="info-valor">{puntos(m.merval.valor)}</b>
                  <span className={`info-var ${signo(m.merval.variacion)}`}>{variacion(m.merval.variacion)}</span>
                  {m.merval.fecha && <small>{hora(m.merval.fecha)}</small>}
                </div>
              )}
              {m.acciones.length > 0 && (
                <ul className="info-acciones">
                  {m.acciones.map((a) => (
                    <li key={a.simbolo}>
                      <span><b>{a.simbolo}</b> <small>{a.nombre}</small></span>
                      <span className="info-precio">{pesos(a.precio)}</span>
                      <span className={`info-var ${signo(a.variacion)}`}>{variacion(a.variacion)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {medios.length > 0 && (
          <div className="info-bloque">
            <h3>Titulares de economía</h3>
            <div className="info-medios">
              {medios.map((t) => (
                <div key={t.medio} className="info-medio">
                  <h4>{t.medio}</h4>
                  <ul>
                    {t.noticias.map((n) => (
                      <li key={n.link}>
                        <a href={n.link} target="_blank" rel="noopener noreferrer">{n.titulo}</a>
                        {n.fecha && <small>{hora(n.fecha)}</small>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="info-fuentes">
          Fuentes: BCRA, DolarApi, ArgentinaDatos, BYMA (vía Data912), Yahoo Finance y las secciones de economía de La Nación, Clarín e Infobae
          (los titulares llevan a la nota en cada medio). Las cotizaciones se actualizan cada 10 minutos y los precios de acciones tienen hasta
          20 minutos de demora. Pasando el mouse sobre una cotización se ven compra, venta y hora. Información de referencia, no constituye
          recomendación de inversión.
        </p>
      </div>
    </section>
  );
}
