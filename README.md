# Web de GFPA Consultores

Sitio institucional del estudio (Inicio, Nosotros, Servicios y Contacto), separado del portal Imayiro.

- Textos: `src/core/estudio.ts`.
- El botón "Imayiro" del menú lleva al portal de clientes: https://imayiro.com.ar
- El formulario de Contacto guarda las consultas en la base propia de la web en Supabase (proyecto GFPA_Web,
  tabla `consultas_web`, creada con `supabase/consultas_web.sql`), separada del portal Imayiro.
  Requiere `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en Vercel (ver `.env.example`).
- Dr. P y el Sabueso de ARCA (`public/asistente`): las consultas (`src/app/api/drp`) se prenden solas cuando están
  cargadas `GEMINI_API_KEY` y `TAVILY_API_KEY` en Vercel.

```
npm install
npm run dev
```
