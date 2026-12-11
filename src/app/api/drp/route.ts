// Consultas del Dr. P: responde con Gemini y busca normativa con Tavily (planes gratuitos).
// Se prende solo cuando están cargadas en Vercel (Settings > Environment Variables):
//   GEMINI_API_KEY  -> https://aistudio.google.com/apikey
//   TAVILY_API_KEY  -> https://app.tavily.com
// (ver src/app/layout.tsx y .env.example). Sin las dos claves responde 503 y el Dr. P sigue con las consultas apagadas.
//
// Regla: el Dr. P NO maneja datos de clientes ni contraseñas. En el plan gratuito Google puede
// usar las consultas para mejorar sus productos, así que esos datos se bloquean antes de enviarse.

const MODEL = 'gemini-3.8-flash';
const DISCLAIMER = 'Esto es orientativo: para tu caso puntual, consultanos en GFPA Consultores.';

const SYSTEM = `Sos el Dr. P, contador del estudio GFPA Consultores (Recoleta, Buenos Aires), y te acompaña tu perro, el Sabueso de ARCA, que rastrea normativa.
Respondé en español rioplatense, con un tono profesional, cordial y sereno, en forma clara y breve (no más de 130 palabras), con pasos concretos cuando sirva.
Usá los resultados de búsqueda que te paso para responder sobre normativa, impuestos o vencimientos (ARCA, monotributo, IVA, Ganancias, Ingresos Brutos, cargas sociales, sociedades, temas laborales). Priorizá fuentes oficiales y nombralas.
No inventes montos, alícuotas ni fechas: si los resultados no alcanzan, decilo y sugerí verificar en arca.gob.ar.
Nunca pidas ni aceptes datos personales de clientes (CUIT, DNI, CBU, nombres, montos de una persona) ni contraseñas o claves fiscales. Si te los dan, pedí que no los compartan.
Terminá SIEMPRE con esta frase exacta, en un renglón aparte: "${DISCLAIMER}"`;

// Detecta datos que no deben salir del navegador del usuario.
function sensitive(text: string): string | null {
  const t = String(text);
  if (/\b(contrase(ñ|n)a|clave fiscal|password|passwd|clave( de)? (acceso|banco|home ?banking)|token|pin)\b/i.test(t)) return 'contraseñas o claves';
  if (/\b\d{2}[-\s.]?\d{8}[-\s.]?\d\b/.test(t)) return 'un CUIT o CUIL';
  if (/\d{22}/.test(t.replace(/[\s-]/g, ''))) return 'un CBU o CVU';
  if (/\b(?:\d[ -]?){13,19}\b/.test(t)) return 'un número de tarjeta o cuenta';
  if (/\b\d{1,2}\.?\d{3}\.?\d{3}\b/.test(t) && /\bdni\b/i.test(t)) return 'un DNI';
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t)) return 'un correo electrónico';
  return null;
}

type Resultado = { url: string; title: string; content: string };

async function search(query: string): Promise<Resultado[]> {
  const r = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.TAVILY_API_KEY}` },
    body: JSON.stringify({ query: query + ' Argentina', search_depth: 'basic', max_results: 5 })
  });
  if (!r.ok) return [];
  const data = await r.json();
  return ((data.results || []) as { url?: unknown; title?: unknown; content?: unknown }[]).filter((x): x is { url: string; title?: unknown; content?: unknown } => typeof x.url === 'string' && x.url.startsWith('https://'))
    .map(x => ({ url: x.url, title: String(x.title || x.url).slice(0, 140), content: String(x.content || '').slice(0, 900) }));
}

type Mensaje = { role: 'user' | 'assistant'; content: string };

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY || !process.env.TAVILY_API_KEY) return Response.json({ error: 'Las consultas todavía no están activas.' }, { status: 503 });
  let body: { messages?: unknown } | null;
  try { body = await request.json(); } catch { return Response.json({ error: 'JSON inválido' }, { status: 400 }); }
  const messages: Mensaje[] = ((Array.isArray(body?.messages) ? body.messages : []) as Partial<Mensaje>[])
    .filter((m): m is Mensaje => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
  const last = messages[messages.length - 1];
  if (!last || last.role !== 'user') return Response.json({ error: 'Falta la consulta' }, { status: 400 });

  // Segunda barrera (la primera está en el navegador): nada sensible llega a Google ni a Tavily.
  const bad = messages.filter(m => m.role === 'user').map(m => sensitive(m.content)).find(Boolean);
  if (bad) return Response.json({ text: `Por seguridad no manejo ${bad}. Reformulá la consulta sin datos de clientes ni contraseñas y te ayudo.\n\n${DISCLAIMER}`, sources: [] });

  // Buscar sólo si la consulta tiene contenido (ahorra búsquedas del plan gratuito).
  const words = last.content.trim().split(/\s+/).length;
  const results = words >= 4 && process.env.TAVILY_API_KEY ? await search(last.content).catch(() => []) : [];
  const context = results.length
    ? 'Resultados de búsqueda (usalos y citá la fuente):\n' + results.map((x, i) => `[${i + 1}] ${x.title} — ${x.url}\n${x.content}`).join('\n\n')
    : 'No hay resultados de búsqueda para esta consulta.';

  const contents = messages.map((m, i) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: i === messages.length - 1 ? `${context}\n\nConsulta: ${m.content}` : m.content }]
  }));

  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    signal: AbortSignal.timeout(45000),
    body: JSON.stringify({ system_instruction: { parts: [{ text: SYSTEM }] }, contents })
  });
  if (r.status === 429) return Response.json({ error: 'Se alcanzó el límite gratuito por ahora. Probá en un rato.' }, { status: 429 });
  if (!r.ok) return Response.json({ error: 'Servicio no disponible' }, { status: 502 });
  const data = await r.json();
  const text = ((data.candidates?.[0]?.content?.parts || []) as { text?: string }[]).map(p => p.text || '').join('').trim();
  return Response.json({
    text: text || 'No pude armar una respuesta ahora.',
    sources: results.slice(0, 4).map(({ url, title }) => ({ url, title }))
  });
}
