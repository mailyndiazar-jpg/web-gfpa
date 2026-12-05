/**
 * Noticias fiscales, económicas y financieras para el inicio del portal.
 * Se muestran solo el título, la fecha y el link a la nota original (no se copia el contenido).
 * Fuentes: canales RSS públicos de cada medio, verificados el 02/12/2026.
 */
export type Categoria = 'Fiscales' | 'Económicas' | 'Financieras';
export interface FuenteNoticias { medio: string; categoria: Categoria; url: string }
export interface Noticia { titulo: string; link: string; fecha: string | null; medio: string; categoria: Categoria }

export const FUENTES_NOTICIAS: FuenteNoticias[] = [
  { medio: 'iProfesional', categoria: 'Fiscales', url: 'https://www.iprofesional.com/rss/impuestos' },
  { medio: 'Ámbito', categoria: 'Económicas', url: 'https://www.ambito.com/rss/pages/economia.xml' },
  { medio: 'Ámbito', categoria: 'Financieras', url: 'https://www.ambito.com/rss/pages/finanzas.xml' },
];

/** Titulares de economía para la página pública del estudio (solo título y link a la nota). Verificados el 03/12/2026. */
export const FUENTES_ECONOMIA: FuenteNoticias[] = [
  { medio: 'La Nación', categoria: 'Económicas', url: 'https://www.lanacion.com.ar/arc/outboundfeeds/rss/category/economia/?outputType=xml' },
  { medio: 'Clarín', categoria: 'Económicas', url: 'https://www.clarin.com/rss/economia/' },
  { medio: 'Infobae', categoria: 'Económicas', url: 'https://www.infobae.com/arc/outboundfeeds/rss/category/economia/' },
];

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
/** Texto plano de un nodo RSS: quita CDATA, etiquetas y entidades. */
export function textoRss(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

const etiqueta = (item: string, nombre: string) => {
  const m = new RegExp(`<${nombre}(?:\\s[^>]*)?>([\\s\\S]*?)</${nombre}>`, 'i').exec(item);
  return m ? textoRss(m[1]) : '';
};

/** Lee los ítems de un RSS 2.0. Ignora los que no tienen título o link http(s). */
export function leerRss(xml: string, fuente: Pick<FuenteNoticias, 'medio' | 'categoria'>, maximo = 6): Noticia[] {
  const salida: Noticia[] = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const titulo = etiqueta(m[0], 'title');
    const link = etiqueta(m[0], 'link') || etiqueta(m[0], 'guid');
    if (!titulo || !/^https?:\/\//.test(link)) continue;
    const pub = etiqueta(m[0], 'pubDate');
    const d = pub ? new Date(pub) : null;
    salida.push({ titulo, link, fecha: d && !isNaN(d.getTime()) ? d.toISOString() : null, medio: fuente.medio, categoria: fuente.categoria });
    if (salida.length >= maximo) break;
  }
  return salida;
}
