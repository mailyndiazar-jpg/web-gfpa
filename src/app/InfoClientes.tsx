import { ORGANISMOS, dolaresUsd, pesos, puntos, variacion, type Cotizacion, type Mercado } from '@/core/inicio/mercado';
import { formatoIndicador, type Indicador } from '@/core/inicio/indicadores';
import { indicadoresDelDia, titularesEconomia } from '@/lib/inicio';
import { mercadoDelDia } from '@/lib/mercado';
import { PROVEEDORES } from '@/core/estudio';
import IconoSitio from './IconoSitio';

/*
 * Información de interés para clientes en la página de Inicio pública.
 *  - Al lado de la presentación (parte azul, compacta): dólar oficial, MEP y blue, Bitcoin, Ethereum,
 *    Merval y S&P 500; y accesos directos a organismos y proveedores.
 *  - Debajo: índices financieros, mercado de acciones y titulares de economía.
 * Cada bloque se oculta si su fuente no responde.
 */

const TZ = 'America/Argentina/Buenos_Aires';
const dia = (f: string | null) => (f ? new Date(`${f.slice(0, 10)}T12:00:00Z`).toLocaleDateString('es-AR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
const hora = (iso: string | null) => (!iso ? '' : iso.length === 10 ? dia(iso) : new Date(iso).toLocaleString('es-AR', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
const signo = (v: number | null) => (v === null ? '' : v > 0 ? 'sube' : v < 0 ? 'baja' : '');

/** Indicadores del BCRA que se muestran al público (sin los dólares, que ya están en Cotizaciones). */
const INDICES_PUBLICOS = [27, 28, 1];
/** Nombres cortos para las tarjetas (el nombre completo queda al pasar el mouse). */
const CORTO: Record<number, string> = { 27: 'Inflación mensual', 28: 'Inflación interanual', 1: 'Reservas BCRA' };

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

const FilaMercado = ({ x }: { x: Mercado }) => (
  <li title={`${x.nombre}${x.fecha ? ` · ${hora(x.fecha)}` : ''}`}>
    <span>{x.nombre}</span>
    <b>{x.unidad === 'usd' ? dolaresUsd(x.valor) : `${puntos(x.valor)} pts`}<i className={`hero-var ${signo(x.variacion)}`}>{variacion(x.variacion)}</i></b>
  </li>
);

/** Columna de la presentación: dólares y mercados (1/4 de la pantalla). */
export function PanelCotizaciones({ d }: { d: Datos }) {
  const { m } = d;
  const fechas = m.dolares.map((c) => c.fecha).filter((f): f is string => !!f).sort();
  const ultima = fechas.length ? fechas[fechas.length - 1] : null;
  if (!m.dolares.length && !m.mercados.length) return null;
  return (
    <aside className="hero-panel">
      {m.dolares.length > 0 && (
        <>
          <h3>Cotizaciones <small>venta{ultima ? ` · ${hora(ultima)}` : ''}</small></h3>
          <ul className="hero-lista">{m.dolares.map((c) => <Fila key={c.nombre} c={c} />)}</ul>
        </>
      )}
      {m.mercados.length > 0 && (
        <>
          <h3>Mercados <small>variación del día</small></h3>
          <ul className="hero-lista">{m.mercados.map((x) => <FilaMercado key={x.nombre} x={x} />)}</ul>
        </>
      )}
    </aside>
  );
}

/** Columna de la presentación (1/4 de la pantalla): organismos oficiales y proveedores de servicios. */
export function PanelAccesos() {
  return (
    <div className="hero-columna" data-drp-evitar>
      <aside className="hero-panel">
        <h3>Organismos oficiales</h3>
        <div className="hero-accesos hero-organismos">
          {ORGANISMOS.map((e) => (
            <a key={e.nombre} href={e.url} target="_blank" rel="noopener noreferrer" className="hero-acceso" title={e.detalle}>
              <span className="info-icono" style={{ background: e.color }}>
                {e.nombre.slice(0, 1)}
                <IconoSitio dominio={e.dominio} />
              </span>
              <b>{e.nombre}</b>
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

/**
 * Debajo de la presentación, en formato compacto: índices en una fila al lado del título,
 * acciones en una cinta que se desplaza sola (se frena con el mouse) y titulares en columnas
 * de alto fijo (se ven 3 por medio; el resto, desplazando dentro de la columna).
 */
export function InfoMercado({ d }: { d: Datos }) {
  const { m, medios, indices } = d;
  const hayIndices = indices.length > 0 || !!m.riesgoPais;
  const hayMercado = !!m.merval || m.acciones.length > 0;
  const acciones = m.acciones.map((a) => (
    <li key={a.simbolo} title={a.nombre}>
      <b>{a.simbolo}</b>
      <span className="info-precio">{pesos(a.precio)}</span>
      <span className={`info-var ${signo(a.variacion)}`}>{variacion(a.variacion)}</span>
    </li>
  ));
  return (
    <section className="inst-seccion info">
      <div className="inst-ancho">
        <div className="info-cabecera">
          <div>
            <p className="inst-eyebrow oscuro">Información para nuestros clientes</p>
            <h2>El día en el mercado</h2>
          </div>
          {hayIndices && (
            <div className="info-grilla" aria-label="Índices financieros">
              {m.riesgoPais && (
                <div className="info-tile" title={`Riesgo país · ${dia(m.riesgoPais.fecha)}`}>
                  <span className="info-nombre">Riesgo país</span>
                  <b className="info-valor">{puntos(m.riesgoPais.valor)} <span className="info-unidad">pb</span></b>
                </div>
              )}
              {indices.map((i) => (
                <div key={i.id} className="info-tile" title={`${i.nombre} · ${dia(i.fecha)}`}>
                  <span className="info-nombre">{CORTO[i.id] ?? i.nombre}</span>
                  <b className="info-valor">{formatoIndicador(i)}</b>
                </div>
              ))}
            </div>
          )}
        </div>

        {hayMercado && (
          <div className="info-cinta" aria-label="Mercado de acciones">
            {m.merval && (
              <div className="info-merval" title={`MSCI Merval (BYMA)${m.merval.fecha ? ` · ${hora(m.merval.fecha)}` : ''}`}>
                <span>Merval</span>
                <b>{puntos(m.merval.valor)}</b>
                <span className={`info-var ${signo(m.merval.variacion)}`}>{variacion(m.merval.variacion)}</span>
              </div>
            )}
            {m.acciones.length > 0 && (
              <div className="info-cinta-ventana">
                <div className="info-cinta-mover">
                  <ul className="info-acciones">{acciones}</ul>
                  <ul className="info-acciones" aria-hidden="true">{acciones}</ul>
                </div>
              </div>
            )}
          </div>
        )}

        {medios.length > 0 && (
          <div className="info-medios" aria-label="Titulares de economía">
            {medios.map((t) => (
              <div key={t.medio} className="info-medio">
                <h4>{t.medio}</h4>
                <ul>
                  {t.noticias.map((n) => (
                    <li key={n.link}>
                      <a href={n.link} target="_blank" rel="noopener noreferrer" title={n.titulo}>{n.titulo}</a>
                      {n.fecha && <small>{hora(n.fecha)}</small>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <p className="info-fuentes">
          Fuentes: BCRA, DolarApi, ArgentinaDatos, BYMA (índice MSCI Merval y acciones vía Data912), Yahoo Finance y las secciones de economía de La Nación, Clarín,
          Infobae, Ámbito e iProfesional. Dólar cada 10 minutos; acciones, índices y criptomonedas con hasta 20 minutos de demora. Información de referencia,
          no constituye recomendación de inversión.
        </p>
      </div>
    </section>
  );
}
