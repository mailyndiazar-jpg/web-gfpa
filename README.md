# Web de GFPA Consultores

Sitio institucional del estudio (Inicio, Nosotros, Servicios y Contacto), separado del portal Imayiro.

- Textos: `src/core/estudio.ts`.
- El botón "Imayiro" del menú lleva al portal de clientes: https://imayiro.com.ar
- El formulario de Contacto guarda las consultas en la base de Supabase del portal (pantalla "Consultas web").
  Requiere `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en Vercel (ver `.env.example`).

```
npm install
npm run dev
```
