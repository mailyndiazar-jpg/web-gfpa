# Web de GFPA Consultores

Sitio institucional del estudio (Inicio, Nosotros, Servicios, Diagnóstico Fiscal y Contacto), separado del portal Imayiro.

- Textos: `src/core/estudio.ts`.
- El botón "Imayiro" del menú lleva al portal de clientes: https://imayiro.com.ar
- El formulario de Contacto guarda las consultas en la base propia de la web en Supabase (proyecto GFPA_Web,
  tabla `consultas_web`, creada con `supabase/consultas_web.sql`), separada del portal Imayiro.
  Requiere `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en Vercel (ver `.env.example`).
- Diagnóstico Fiscal (`/diagnostico-fiscal`): textos y preguntas en `DIAGNOSTICO` (`src/core/estudio.ts`), mensaje de WhatsApp y
  validaciones en `src/core/diagnostico.ts`. No guarda nada en el servidor: las respuestas salen por el WhatsApp del visitante.
- MicroApps (`/microapps`): cuatro calculadoras para empresas. Textos en `MICROAPPS` (`src/core/estudio.ts`); topes, alícuotas y tasa de ARCA en
  `src/core/microapps/parametros.ts` (revisarlos cuando sale una norma nueva); cuentas en `src/core/microapps/calculos.ts`. La inflación y las tasas
  de mercado se consultan solas (`src/lib/microapps.ts`). Los importes se procesan en el navegador y no se guardan.
  Ventas reales muestra los 12 últimos meses terminados y avanza sola el día 1 (`ventana12`); si el INDEC todavía no publicó la inflación del último, la estima
  y lo avisa. El informe PDF se arma en el navegador con jsPDF (`src/app/microapps/ventas-reales/informe.ts`).
- Política de privacidad (`/privacidad`): texto en `PRIVACIDAD` (`src/core/estudio.ts`). Actualizarla si la web suma formularios, bases de datos o proveedores.
- Dr. P y el Sabueso de ARCA (`public/asistente`): las consultas (`src/app/api/drp`) se prenden solas cuando están
  cargadas `GEMINI_API_KEY` y `TAVILY_API_KEY` en Vercel.

```
npm install
npm run dev
```
