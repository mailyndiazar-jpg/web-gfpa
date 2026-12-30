import './globals.css';
import Link from 'next/link';
import { ESTUDIO, IMAGENES, MAPA } from '@/core/estudio';
import Script from 'next/script';
import MenuPublico from './MenuPublico';

export const metadata = {
  title: 'GFPA Consultores',
  description: 'Estudio contable: asesoramiento contable, impositivo, laboral y administrativo para PyMEs, emprendedores y personas desde 2009.',
};

const consultasActivas = !!(process.env.GEMINI_API_KEY && process.env.TAVILY_API_KEY);

/** Web institucional de GFPA Consultores. El portal de clientes (Imayiro) es un proyecto aparte: imayiro.com.ar. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>
        <header>
          <Link href="/" className="marca"><img src="/logo-gfpa.svg" alt="GFPA Consultores, Estudio Jurídico Contable" width={644} height={290} /></Link>
          <MenuPublico />
        </header>
        <main>{children}</main>
        <footer className="inst-pie" style={{ backgroundImage: `linear-gradient(rgba(20,28,45,.85), rgba(20,28,45,.92)), url(${IMAGENES.fondoPie})` }}>
          <div>
            <b>GFPA CONSULTORES</b>
            <span>{ESTUDIO.frase}</span>
          </div>
          <div>
            <b>Contactanos</b>
            <span>{ESTUDIO.direccion}</span>
            <span>Email: <a href={`mailto:${ESTUDIO.email}`}>{ESTUDIO.email}</a></span>
          </div>
          <iframe className="inst-mapa" src={MAPA} title="Mapa de la oficina" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          <small>© {ESTUDIO.desde}-{new Date().getFullYear()} Todos los derechos reservados. GFPA CONSULTORES · <Link href="/privacidad">Política de privacidad</Link></small>
        </footer>
        {/* Dr. P y el Sabueso de ARCA (public/asistente). Las consultas (src/app/api/drp) se prenden solas cuando
            están cargadas GEMINI_API_KEY y TAVILY_API_KEY en Vercel; sin ellas, el Dr. P solo saluda y reacciona. */}
        <Script id="drp-opciones" strategy="afterInteractive">{`window.DRP_OPTIONS = ${JSON.stringify(consultasActivas ? { chat: true, endpoint: '/api/drp', contactUrl: '/contacto' } : { chat: false, contactUrl: '/contacto' })};`}</Script>
        <Script src="/asistente/drp3d.js" type="module" strategy="afterInteractive" />
      </body>
    </html>
  );
}
