/**
 * Textos de las páginas públicas del estudio (lo que se ve antes de ingresar al portal).
 * Son los mismos de la web anterior (gfpaconsultores.com.ar), con solo correcciones de ortografía.
 * Para cambiar un texto, se edita acá.
 */

export const ESTUDIO = {
  nombre: 'GFPA Consultores',
  lema: 'Estudio contable a la vanguardia de la optimización de procesos',
  frase: '“Más de 15 años junto a las PyMEs argentinas”',
  direccion: 'Charcas 3036 3ro D, C.A.B.A. (Recoleta)',
  telefono: '+54 9 11 5753-9885',
  whatsapp: 'https://wa.me/5491157539885',
  email: 'contacto@gfpaconsultores.com.ar',
  razonSocial: 'GFPA CONSULTORES SRL',
  cuit: '30-71806162-4',
  desde: 2009,
  /** Páginas públicas (se ven sin iniciar sesión). */
  paginas: [
    { href: '/', texto: 'Inicio' },
    { href: '/nosotros', texto: 'Nosotros' },
    { href: '/servicios', texto: 'Servicios' },
    { href: '/diagnostico-fiscal', texto: 'Diagnóstico Fiscal' },
    { href: '/contacto', texto: 'Contacto' },
  ],
};

/** Inicio */
export const PORTADA = {
  parrafos: [
    'Desde 2009 acompañamos a empresarios y empresas en la gestión contable, impositiva, laboral y administrativa. Somos un estudio que creció y crece a la par de nuevas empresas y nuevos emprendedores. Cada nuevo monotributista, responsable inscripto o sociedad comercial es una nueva gran empresa en potencia. Esa es nuestra forma de ver a nuestros clientes desde hace más de 15 años.',
    'Trabajamos con una mirada integral, combinando experiencia profesional, tecnología y planificación para brindar respuestas claras y ayudar a nuestros clientes a tomar mejores decisiones. Tendrán soporte en materia contable, impositiva, laboral, notarial, seguros y legales al alcance y a medida de la necesidad del crecimiento de su empresa.',
  ],
  titulo: 'Lo importante son las soluciones, no los tecnicismos.',
  intro: 'Analizamos cada situación, anticipamos contingencias y acompañamos a nuestros clientes para que puedan entender dónde están parados, qué alternativas tienen y cuál es el impacto de cada decisión.',
  contacto: {
    titulo: 'Contáctanos',
    texto: 'En menos de 24 horas obtendrás respuesta a tus inquietudes, solicitudes o consultas. Estamos para asesorarte y acompañarte.',
    boton: 'Contáctanos',
  },
};

export const PILARES = [
  { titulo: 'Asesoramiento integral', parrafos: ['Brindamos asistencia contable, impositiva, laboral y administrativa, adaptándonos a las características y necesidades de cada empresa.'] },
  { titulo: 'Planificación', parrafos: ['Trabajamos de manera anticipada para detectar oportunidades, reducir contingencias y evitar que las decisiones fiscales se tomen cuando ya es demasiado tarde.'] },
  { titulo: 'Tecnología y procesos', parrafos: ['Utilizamos herramientas digitales y procesos de trabajo estandarizados para mejorar los tiempos de respuesta, reducir errores y facilitar el intercambio de información con nuestros clientes.'] },
  { titulo: 'Acompañamiento', parrafos: ['Buscamos construir relaciones de largo plazo.', 'Nuestro objetivo es que cada cliente cuente con un equipo profesional al que pueda recurrir cuando necesita resolver una consulta, analizar una decisión o enfrentar una situación compleja.'] },
];

export const SECTORES = {
  titulo: 'Experiencia en distintos sectores',
  texto: 'A lo largo de nuestra trayectoria hemos trabajado con empresas y profesionales de diferentes actividades, entre ellas:',
  lista: ['Construcción', 'Gastronomía', 'Energía', 'Automotriz', 'Software', 'Economía del Conocimiento', 'Medicina', 'Servicios Profesionales', 'Seguridad', 'Comercio'],
};

/** Nosotros */
export const NOSOTROS = {
  titulo: 'GFPA Consultores: tu aliado contable estratégico',
  izquierda: [
    'En GFPA Consultores acompañamos a PyMEs, empresarios y profesionales en la gestión contable, impositiva y laboral de sus actividades.',
    'Desde 2009 trabajamos para que nuestros clientes puedan cumplir con sus obligaciones, anticipar contingencias y tomar decisiones con información clara, confiable y oportuna.',
    'Combinamos experiencia profesional, actualización permanente y herramientas tecnológicas que nos permiten ordenar procesos, reducir errores y brindar respuestas más ágiles.',
    'Nuestro objetivo es conocer cada negocio, entender su realidad y aportar soluciones concretas que ayuden a gestionarlo con mayor previsibilidad.',
  ],
  firma: 'GFPA Consultores – Lo importante son las soluciones, no los tecnicismos.',
  derecha: [
    'Brindamos un servicio pensado para empresas y profesionales que necesitan un estudio contable presente en la gestión cotidiana y no solamente al momento de cumplir con un vencimiento.',
    'Acompañamos desde la planificación fiscal y la organización administrativa hasta las consultas y decisiones que surgen en el día a día, con el objetivo de que cada cliente pueda trabajar con mayor orden y previsibilidad.',
    'Nuestro equipo combina experiencia, capacitación permanente y herramientas digitales que facilitan el intercambio de información y mejoran los tiempos de respuesta.',
    'Buscamos construir relaciones profesionales de largo plazo, basadas en la confianza, la responsabilidad y el conocimiento profundo de cada cliente.',
  ],
  servicios: {
    titulo: 'Servicios integrales de GFPA Consultores',
    lista: [
      { titulo: 'Contabilidad mensual', texto: 'Llevamos la contabilidad diaria y mensual de tu empresa, ordenando ingresos, gastos y documentación de forma clara. Esto te permite ahorrar tiempo administrativo, reducir errores y contar con información confiable para decidir con tranquilidad.' },
      { titulo: 'Estados contables y reportes', texto: 'Preparamos balances, estados contables y reportes de gestión listos para bancos, inversores y organismos de control. Ganás transparencia, cumplís con los requisitos formales y mejorás la lectura de la situación financiera de tu negocio.' },
      { titulo: 'Impuestos para empresas', texto: 'Calculamos y presentamos tus declaraciones juradas de IVA, Ganancias, Ingresos Brutos y otros tributos. Te ayudamos a pagar lo justo, en tiempo y forma, reduciendo riesgos de multas, intereses y fiscalizaciones innecesarias.' },
      { titulo: 'Impuestos para personas', texto: 'Asesoramos en Ganancias, Bienes Personales y otros impuestos personales, incluyendo inversiones y rentas del exterior. Optimizamos tu carga fiscal dentro del marco legal, evitando sorpresas y mejorando tu planificación financiera.' },
      { titulo: 'Sueldos y jornales', texto: 'Gestionamos la liquidación mensual de haberes, horas extras, licencias y conceptos especiales para tu equipo. Aseguramos cálculos correctos y recibos en regla, evitando conflictos laborales y ahorrándote tiempo operativo.' },
      { titulo: 'Cargas sociales y sindicatos', texto: 'Realizamos la liquidación de cargas sociales, sindicatos y ART, controlando vencimientos y cambios normativos. Así mantenés tu empresa al día, reducís riesgos de sanciones y protegés mejor a tus colaboradores.' },
      { titulo: 'Asesoramiento empresarial', texto: 'Te acompañamos en decisiones clave: elección de estructura legal, crecimiento, costos y rentabilidad. Obtenés una mirada externa profesional que te ayuda a ordenar números, reducir riesgos y mejorar resultados.' },
      { titulo: 'Planificación financiera y fiscal', texto: 'Diseñamos estrategias simples para organizar tu flujo de fondos, inversiones y obligaciones impositivas. Lográs mayor previsibilidad, mejor uso del dinero disponible y un cumplimiento normativo más ordenado y sostenible.' },
    ],
  },
  forma: {
    titulo: 'Nuestro equipo y forma de trabajo',
    izquierda: [
      'En GFPA Consultores somos un equipo de contadores y asesores que trabaja de manera cercana con cada cliente.',
      'Combinamos experiencia técnica, actualización permanente y conocimiento del negocio para brindar respuestas claras y acompañar la toma de decisiones con información confiable.',
      'Nuestra forma de trabajo comienza con un relevamiento de la situación de cada empresa o profesional. A partir de allí definimos prioridades, organizamos las tareas y establecemos un esquema de seguimiento acorde a sus necesidades.',
      'Mantenemos una comunicación permanente a través de reuniones presenciales o virtuales y herramientas digitales que facilitan el intercambio de información y documentación.',
      'Cuando corresponde, preparamos reportes e información de gestión para que nuestros clientes puedan comprender mejor su situación contable, fiscal y financiera.',
      'Trabajamos bajo tres principios fundamentales: responsabilidad, transparencia y confidencialidad.',
      'Buscamos que cada cliente tenga un equipo profesional al que pueda recurrir tanto para las tareas habituales como para analizar decisiones o resolver situaciones que requieren atención específica.',
    ],
    derecha: [
      'Nuestro trabajo comienza con un relevamiento inicial de la empresa o actividad, en el que analizamos su situación actual, detectamos riesgos y definimos prioridades.',
      'A partir de ese diagnóstico organizamos un plan de trabajo, con tareas, vencimientos y responsables definidos dentro del equipo de GFPA Consultores.',
      'Durante la relación profesional mantenemos canales de comunicación abiertos para consultas habituales y situaciones que requieren atención inmediata, utilizando herramientas digitales para facilitar el intercambio de información y documentación.',
      'Cuando la actividad lo requiere, elaboramos informes contables y de gestión que permiten seguir la evolución del negocio, anticipar desvíos y tomar decisiones con mayor información.',
      'Todo nuestro trabajo se desarrolla bajo criterios de responsabilidad, confidencialidad y resguardo de la información, con el objetivo de construir relaciones profesionales de largo plazo.',
    ],
  },
  contacto: { titulo: 'Contacto y asesoramiento con GFPA Consultores', boton: 'Quiero asesoramiento ahora' },
};

/** Servicios */
export const SERVICIOS = {
  titulo: 'Servicios contables y asesoramiento integral',
  lista: [
    { titulo: 'Liquidación de impuestos', texto: 'Nos ocupamos de calcular y presentar tus impuestos en tiempo y forma, para que no tengas que preocuparte por vencimientos, recargos ni multas. Analizamos tu actividad, revisamos comprobantes y aplicamos correctamente las normas vigentes. Así evitás sorpresas con ARCA y los fiscos provinciales.' },
    { titulo: 'Contabilidad mensual', texto: 'Llevamos la contabilidad mensual de tu negocio de manera clara y ordenada. Registramos ingresos y gastos, conciliamos cuentas y preparamos reportes simples para que sepas cuánto ganás realmente. Esto te permite tomar decisiones con datos y no solo con intuición.' },
    { titulo: 'Sueldos y jornales', texto: 'Gestionamos la liquidación de sueldos, jornales y cargas sociales para que cumplas con todas tus obligaciones laborales sin errores. Calculamos haberes, horas extras, licencias y aportes, y preparamos los recibos listos para entregar a tu personal. Así evitás reclamos y ahorrás tiempo administrativo.' },
    { titulo: 'Asesoramiento impositivo', texto: 'Te ayudamos a elegir el encuadre impositivo más conveniente y a planificar tus impuestos para pagar lo que corresponde, ni más ni menos. Analizamos tu facturación, tus costos y tus proyectos para anticipar el impacto fiscal de cada decisión.' },
    { titulo: 'Asesoramiento laboral y previsional', texto: 'Brindamos asesoramiento en temas laborales y previsionales para empleadores y trabajadores. Revisamos altas y bajas, categorías, convenios, aportes y situaciones especiales como licencias o despidos, buscando siempre soluciones claras y ajustadas a la ley. También orientamos sobre aportes jubilatorios y regularización de aportes faltantes.' },
    { titulo: 'Constitución de sociedades', texto: 'Acompañamos todo el proceso de creación de tu empresa: elección del tipo societario, redacción de estatutos, trámites ante organismos y puesta en marcha. Nuestro objetivo es que puedas empezar a operar rápido y con una estructura adecuada a tu proyecto.' },
  ],
  tiposTitulo: 'Servicios pensados para cada tipo de cliente',
};

export const CLIENTES_TIPO = [
  {
    titulo: 'Servicios para empresas',
    parrafos: [
      'Acompañamos a tu empresa en el día a día para que puedas enfocarte en el negocio y no en los trámites. Nos ocupamos de ordenar la información contable, anticipar vencimientos y detectar a tiempo posibles inconvenientes con ARCA y otros organismos, siempre con un trato cercano y disponible para tus consultas.',
      'Trabajamos de manera preventiva, revisando procesos y obligaciones para evitar multas, intereses y sorpresas de último momento. Así, ayudamos a que tu empresa ahorre tiempo, dinero y energía, con información clara para tomar mejores decisiones.',
    ],
    items: ['Gestión integral de impuestos y presentaciones mensuales.', 'Liquidación de sueldos y asesoramiento laboral básico.', 'Organización contable y reportes simples para la gestión.', 'Planificación fiscal para reducir cargas innecesarias.', 'Acompañamiento en inspecciones y requerimientos de ARCA.'],
  },
  {
    titulo: 'Servicios para emprendedores y monotributistas',
    parrafos: [
      'Si estás empezando o ya venís trabajando por tu cuenta, te ayudamos a ordenar tu actividad para que crecer no signifique más complicaciones. Te explicamos cada paso con un lenguaje simple, para que sepas qué estás pagando, por qué y cómo aprovechar mejor tus recursos.',
      'Nuestro objetivo es que no pierdas tiempo en trámites ni te lleves sorpresas con ARCA. Te acompañamos de forma cercana, revisando tu situación periódicamente para prevenir problemas y ayudarte a pagar lo justo y necesario, cuidando tu flujo de caja y tu tranquilidad.',
    ],
    items: ['Alta y recategorización de monotributo.', 'Control de vencimientos y recordatorios personalizados.', 'Asesoramiento para facturar correctamente y evitar sanciones.', 'Análisis para pasar a responsable inscripto en el momento adecuado.', 'Revisión periódica para evitar deudas y multas con ARCA.'],
  },
  {
    titulo: 'Servicios para personas físicas',
    parrafos: [
      'Acompañamos a personas que necesitan ordenar sus impuestos personales, alquileres, inversiones u otras actividades, sin tecnicismos ni complicaciones. Te explicamos de forma clara qué tenés que presentar, qué podés deducir y cómo organizar tu documentación para estar tranquilo frente a ARCA y otros organismos.',
      'Trabajamos de manera preventiva, revisando tu situación año a año para evitar intimaciones, multas o pagos de más. Nuestro objetivo es que ahorres tiempo, aproveches todos los beneficios disponibles y tengas siempre una visión simple de tu situación impositiva.',
    ],
    items: ['Declaraciones juradas de Ganancias y Bienes Personales.', 'Asesoramiento por alquileres, honorarios e ingresos adicionales.', 'Revisión de deducciones para pagar menos impuestos dentro de la ley.', 'Orden y control de documentación para responder a ARCA sin estrés.', 'Acompañamiento en planes de pago y regularización de deudas.'],
  },
];

/** Contacto */
export const CONTACTO = {
  titulo: 'Contactanos',
  parrafo1: 'Es posible comunicarse a través de las líneas telefónicas o del correo electrónico indicados en el encabezado y al pie de esta página. También se puede escribir por WhatsApp eligiendo abajo el tema de la consulta; será respondida a la brevedad. El equipo está disponible para responder cualquier pregunta sobre los servicios o para programar una cita para una consulta personalizada.',
  parrafo2: { antes: 'Brindamos un ', resaltado: 'servicio excepcional y existe un firme compromiso con la satisfacción de tus necesidades', despues: '. Un equipo de expertos está preparado para ayudar en cada etapa del proceso.' },
  whatsapp: 'CLICK ACÁ y contactanos',
  /** Títulos de las dos tarjetas de la página. */
  temasTitulo: '¿Sobre qué querés consultar?',
  temasBajada: 'Elegí el tema y te abrimos WhatsApp con el mensaje listo para enviar.',
  /** Botones de consulta: cada uno abre WhatsApp con el mensaje ya escrito, así se sabe el tema. */
  temas: [
    { titulo: 'Monotributo', texto: 'Altas, recategorizaciones, facturación y pagos.', mensaje: 'Hola, quiero hacer una consulta sobre MONOTRIBUTO.' },
    { titulo: 'Responsable Inscripto', texto: 'IVA, Ganancias, Ingresos Brutos y presentaciones.', mensaje: 'Hola, quiero hacer una consulta sobre RESPONSABLE INSCRIPTO.' },
    { titulo: 'Sociedad Comercial', texto: 'Constitución, contabilidad e impuestos de tu empresa.', mensaje: 'Hola, quiero hacer una consulta sobre SOCIEDAD COMERCIAL.' },
  ],
  datosTitulo: 'Datos de contacto',
  respuesta: 'Respondemos en menos de 24 horas.',
};

/** Diagnóstico Fiscal: textos y preguntas. El mensaje de WhatsApp se arma en src/core/diagnostico.ts. */
export const DIAGNOSTICO = {
  ruta: '/diagnostico-fiscal',
  nombre: 'Diagnóstico Fiscal',
  /** Página de política de privacidad que enlaza la casilla de aceptación (con null, la casilla no la menciona). */
  privacidad: '/privacidad' as string | null,
  /** Bloque de la página de inicio. */
  portada: {
    texto: 'Conocé el estado de tu situación impositiva y detectá oportunidades de mejora.',
    boton: 'Realizar diagnóstico',
  },
  intro: {
    titulo: '¿Sabés realmente cómo está tu situación fiscal?',
    parrafos: [
      'Tu estructura fiscal puede tener oportunidades de mejora que todavía no estás aprovechando.',
      'En GFPA Consultores te ayudamos a identificar posibles inconsistencias, riesgos y oportunidades de optimización en tu situación impositiva.',
      'Respondé unas preguntas breves y nuestro equipo podrá conocer tu situación para orientarte profesionalmente.',
    ],
    destacado: 'Completá tu diagnóstico inicial. Es simple, confidencial y sin compromiso.',
    boton: 'Iniciar diagnóstico',
    duracion: 'Entre 2 y 3 minutos',
  },
  /** Las preguntas de cada paso. "mensaje" es el nombre con el que sale cada respuesta en el WhatsApp. */
  pasos: [
    {
      titulo: 'Tu actividad',
      preguntas: [
        { id: 'situacion', mensaje: 'Situación impositiva', texto: '¿Cuál es tu situación impositiva actual?', opciones: ['Monotributista', 'Responsable Inscripto', 'Sociedad (SRL, SA, SAS u otra)', 'Persona física sin actividad registrada', 'No estoy seguro', 'Otra situación'] },
        { id: 'actividad', mensaje: 'Actividad', texto: '¿Cuál es tu actividad principal?', opciones: ['Comercio', 'Servicios', 'Industria', 'Actividad profesional', 'Construcción', 'Gastronomía', 'Transporte y logística', 'Actividad agropecuaria', 'Otra'] },
        { id: 'jurisdiccion', mensaje: 'Jurisdicción', texto: '¿Dónde desarrollás tu actividad?', opciones: ['Provincia de Buenos Aires', 'Ciudad Autónoma de Buenos Aires', 'En varias provincias', 'En todo el país', 'En el exterior', 'Otra jurisdicción'] },
      ],
    },
    {
      titulo: 'Tu estructura',
      preguntas: [
        { id: 'empleados', mensaje: 'Empleados', texto: '¿Tenés empleados registrados?', opciones: ['Sí', 'No', 'Estoy pensando en incorporar personal'] },
        { id: 'contador', mensaje: 'Contador actual', texto: '¿Tenés contador o estudio contable actualmente?', opciones: ['Sí, tengo contador', 'No, actualmente no tengo', 'Estoy buscando cambiar de estudio contable', 'Tengo contador, pero necesito una segunda opinión'] },
        { id: 'administracion', mensaje: 'Administración', texto: '¿Cómo llevás actualmente la administración de tu negocio?', opciones: ['Tengo todo organizado y actualizado', 'Tengo algunas cuestiones pendientes', 'Me cuesta mantener el orden administrativo', 'Necesito profesionalizar la administración', 'No tengo un sistema definido'] },
      ],
    },
    {
      titulo: 'Tu situación fiscal',
      preguntas: [
        { id: 'fiscal', mensaje: 'Situación fiscal', texto: '¿Cómo describirías tu situación fiscal actual?', opciones: ['Está ordenada y al día', 'Tengo algunas dudas sobre mis obligaciones', 'Tengo impuestos o presentaciones pendientes', 'Tengo deudas o intimaciones', 'No tengo claridad sobre mi situación'] },
        { id: 'revision', mensaje: 'Revisión impositiva', texto: '¿Realizás revisiones periódicas de tu estructura impositiva?', opciones: ['Sí, periódicamente', 'Solamente cuando surge algún problema', 'No, nunca hice una revisión integral', 'No estoy seguro'] },
        { id: 'necesidades', mensaje: 'Mis necesidades', texto: '¿Qué aspecto te gustaría mejorar o resolver?', varias: true, opciones: ['Revisar mi carga tributaria', 'Detectar posibles riesgos fiscales', 'Ordenar mis obligaciones impositivas', 'Revisar mi estructura societaria', 'Mejorar la administración de mi empresa', 'Revisar costos laborales y cargas sociales', 'Cambiar de contador o estudio contable', 'Obtener asesoramiento integral', 'Otro'] },
      ],
    },
  ] as PasoDiagnostico[],
  datos: {
    paso: 'Tus datos',
    titulo: '¡Ya estamos llegando al final!',
    texto: 'Dejanos tus datos para que nuestro equipo pueda recibir tu diagnóstico y ponerse en contacto.',
    comentario: '¿Querés contarnos algo más sobre tu situación?',
    acepto: 'Acepto que GFPA Consultores utilice estos datos para responder mi consulta y contactarme en relación con el diagnóstico solicitado.',
  },
  final: {
    paso: 'Envío',
    aviso: 'Falta un último paso',
    titulo: 'Tu diagnóstico está listo para ser enviado',
    parrafos: [
      'Gracias por confiar en GFPA Consultores.',
      'Ya tenemos una primera aproximación a tu situación. Enviá tus respuestas a nuestro equipo para que podamos analizar tu consulta y orientarte.',
    ],
    boton: 'Enviar mi diagnóstico por WhatsApp',
    /** Instrucciones junto al botón, antes y después de tocarlo. */
    pendiente: { titulo: 'Todavía no recibimos tu consulta.', texto: 'Para finalizar, tocá el botón verde. Se abre tu WhatsApp con el mensaje ya escrito: ahí solo tenés que tocar enviar.' },
    abierto: { titulo: '¿Ya tocaste enviar en WhatsApp?', texto: 'Tu consulta nos llega recién cuando enviás el mensaje. Si no lo enviaste, volvé a tocar el botón verde.' },
  },
  cierre: {
    frase: 'La tecnología nos ayuda a detectar. Nuestra experiencia profesional nos permite interpretar y asesorar.',
    firma: 'GFPA Consultores',
    lema: '15 años junto a las Pymes Argentinas.',
  },
};

export type PreguntaDiagnostico = { id: string; mensaje: string; texto: string; opciones: string[]; varias?: boolean };
export type PasoDiagnostico = { titulo: string; preguntas: PreguntaDiagnostico[] };

/** MicroApps: calculadoras para empresas. Los valores de cada norma están en src/core/microapps/parametros.ts. */
export const MICROAPPS = {
  ruta: '/microapps',
  nombre: 'MicroApps',
  portada: { texto: 'Calculá tus ventas reales, impuestos, retenciones y sueldos, y cuánto te queda limpio.', boton: 'Abrir MicroApps' },
  titulo: 'Cálculos rápidos para tu empresa',
  bajada: 'Elegí una, cargá tus números y mirá el resultado al instante. Son gratis, sin registro, y tus datos no salen de tu navegador.',
  /** Va debajo del título de cada MicroApp (pedido de Mai). */
  aviso: 'Las MicroApps no sustituyen de ninguna manera el asesoramiento personal. Los cálculos son aproximados y de referencia.',
  consulta: '¿Querés revisarlo con un contador?',
  /** Invitación al final del diagnóstico de ventas reales. */
  diagnosticoVentas: {
    titulo: '¿Querés saber qué hay detrás de estos números?',
    texto: 'Un contador de GFPA puede analizar tus ventas, tus márgenes y tus impuestos, y decirte por dónde empezar.',
    boton: 'Solicitar diagnóstico profesional',
    mensaje: 'Hola GFPA, usé la calculadora de ventas reales de la web y quiero solicitar un diagnóstico profesional.',
  },
  lista: [
    { id: 'ventas-reales', nombre: 'Ventas reales', pregunta: '¿Estás vendiendo más o es la inflación?', texto: 'Cargá tus ventas de los últimos 12 meses y comparalas en pesos de hoy.' },
    { id: 'iva', nombre: 'IVA: invertir o financiar', pregunta: '¿Conviene pagar el IVA o invertir esa plata?', texto: 'Compará plazo fijo, FIMA y SPY500 contra la tasa que cobra ARCA.' },
    { id: 'retencion-ganancias', nombre: 'Retención RG 830', pregunta: '¿Cuánto tengo que retener de Ganancias?', texto: 'Calculá la retención al pagar una factura de bienes, servicios o alquileres.' },
    { id: 'costo-salarial', nombre: 'Costo salarial', pregunta: '¿Cuánto cuesta un empleado por mes?', texto: 'Poné el sueldo en mano y conocé el costo total para tu empresa.' },
    { id: 'carga-tributaria', nombre: 'Carga tributaria', pregunta: '¿Cuánto te queda limpio de una venta?', texto: 'Poné el precio final, elegí los impuestos que pagás y mirá cuánto se lleva cada uno.' },
    { id: 'monotributo-o-inscripto', nombre: 'Monotributo o Inscripto', pregunta: '¿Monotributo o Responsable Inscripto?', texto: 'Con tu facturación y tus compras, compará cuánto pagás en cada régimen y dónde se igualan.' },
  ],
} as const;
export type IdMicroApp = (typeof MICROAPPS)['lista'][number]['id'];

/**
 * Política de privacidad (Ley 25.326). Describe lo que la web hace de verdad con los datos: si se suma un formulario,
 * una base de datos, estadísticas o un proveedor nuevo, hay que actualizar este texto y la fecha.
 * En los párrafos, el texto antes de "::" se muestra en negrita.
 */
export const PRIVACIDAD: { titulo: string; actualizacion: string; intro: string; secciones: SeccionPrivacidad[] } = {
  titulo: 'Política de privacidad',
  actualizacion: '29 de diciembre de 2026',
  intro: 'En GFPA Consultores usamos tus datos personales para responder tu consulta y contactarte. No los vendemos. Esta política explica qué datos recibimos a través de la web, para qué los usamos y cómo podés ejercer tus derechos según la Ley 25.326 de Protección de los Datos Personales.',
  secciones: [
    { titulo: 'Quién es responsable de tus datos', parrafos: [
      `${ESTUDIO.razonSocial}, CUIT ${ESTUDIO.cuit}, con domicilio en ${ESTUDIO.direccion}. Para cualquier tema sobre tus datos, escribinos a ${ESTUDIO.email}.`,
    ] },
    { titulo: 'Qué datos recibimos y para qué', parrafos: [
      'Diagnóstico Fiscal.::Te pedimos nombre y apellido, empresa o actividad, teléfono y correo electrónico, además de tus respuestas sobre tu actividad y tu situación fiscal. Podés agregar un comentario. Usamos esos datos para analizar tu consulta, orientarte y contactarte en relación con el diagnóstico.',
      'Tus respuestas quedan en la pestaña de tu navegador mientras completás el cuestionario. La web no las guarda en sus servidores. Las recibimos únicamente cuando vos enviás el mensaje desde tu WhatsApp.',
      'Contacto.::Los botones de consulta abren WhatsApp con un mensaje ya escrito. Si lo enviás, o si nos escribís por correo, recibimos tu número o dirección y lo que nos cuentes.',
      'MicroApps.::Los importes que cargás en las calculadoras se procesan en tu navegador. No los recibimos ni los guardamos, y se borran al salir de la página.',
      'Asistente Dr. P.::Cuando le hacés una consulta, el texto se envía a Google (Gemini) para preparar la respuesta y a Tavily para buscar información pública. Google puede usar esas consultas para mejorar sus productos, y su personal puede leerlas. La web no guarda la conversación. No escribas ahí datos personales, claves ni datos de tus clientes: para tu caso particular, contactanos directamente.',
      'Datos técnicos.::Al visitar la web, nuestro proveedor de alojamiento recibe tu dirección IP y datos de tu navegador, necesarios para mostrar el sitio y mantenerlo seguro.',
    ] },
    { titulo: 'Si no querés darnos tus datos', parrafos: [
      'Darnos tus datos es voluntario. Los campos obligatorios del Diagnóstico Fiscal son los que necesitamos para responderte; sin ellos no vas a poder completarlo. Si los datos son inexactos, es posible que no podamos contactarte u orientarte bien.',
      'No te pedimos datos sensibles, como los de salud, religión, opiniones políticas o afiliación sindical. Te pedimos que no los incluyas, ni tampoco tu clave fiscal u otras contraseñas.',
    ] },
    { titulo: 'Quiénes más intervienen', parrafos: [
      'Acceden a tu consulta las personas de nuestro equipo que la atienden. Además, la web usa servicios de otras empresas, que tratan datos según sus propias políticas:',
    ], lista: [
      'WhatsApp (Meta):::recibir tu diagnóstico o tu consulta.',
      'Vercel:::alojar la web.',
      'Google:::mapa de la oficina, videos de YouTube, íconos de sitios y respuestas del Dr. P.',
      'Tavily:::búsquedas del Dr. P.',
      'jsDelivr, Amazon CloudFront y Pexels:::cargar imágenes y componentes de la web.',
    ], cierre: 'También podemos entregar datos cuando una ley o una autoridad competente lo exija.' },
    { titulo: 'Datos fuera de la Argentina', parrafos: [
      'Algunos de estos proveedores procesan datos en otros países, entre ellos Estados Unidos, que no figura en la lista argentina de países con nivel adecuado de protección. Al aceptar el uso de tus datos en el Diagnóstico Fiscal, prestás también tu consentimiento para esa transferencia, con la finalidad de recibir y responder tu consulta.',
    ] },
    { titulo: 'Cuánto tiempo los conservamos', parrafos: [
      'No guardamos tus consultas en una base de datos. Lo que nos enviás queda en la conversación de WhatsApp o en el correo por el que nos escribiste, y podés pedirnos que lo borremos. Si pasás a ser cliente, conservamos la información durante la relación profesional y los plazos que exija la ley.',
    ] },
    { titulo: 'Cookies y almacenamiento en tu navegador', parrafos: [
      'La web no usa cookies propias de publicidad ni de seguimiento. Guarda en tu navegador tus respuestas del Diagnóstico Fiscal, que se borran al cerrar la pestaña, y tu preferencia sobre dónde mostrar u ocultar al Dr. P. Los mapas y videos de Google pueden usar sus propias cookies o tecnologías similares.',
    ] },
    { titulo: 'Cómo los protegemos', parrafos: [
      'La web usa conexión cifrada (HTTPS). Aplicamos medidas técnicas y organizativas para evitar la pérdida, la alteración o el acceso no autorizado a tus datos, y nuestro equipo tiene deber de confidencialidad.',
    ] },
    { titulo: 'Tus derechos', parrafos: [
      `Podés pedirnos acceder a tus datos, corregirlos, actualizarlos o suprimirlos. También podés retirar tu consentimiento o pedir que no te contactemos más. Escribinos a ${ESTUDIO.email} y acreditá tu identidad.`,
    ], lista: [
      'Acceso:::respondemos dentro de los 10 días corridos. Es gratuito a intervalos no inferiores a seis meses, salvo que acredites un interés legítimo.',
      'Corrección, actualización o supresión:::la hacemos dentro de los 5 días hábiles, sin cargo. No procede suprimir datos que debamos conservar por obligación legal.',
    ],
    // Leyenda obligatoria (Resolución AAIP 14/2018, art. 3): va textual, no se modifica.
    leyenda: 'LA AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.' },
    { titulo: 'Cambios en esta política', parrafos: [
      'Si cambiamos esta política, publicamos la nueva versión en esta página con su fecha de actualización.',
    ] },
  ],
};
export type SeccionPrivacidad = { titulo: string; parrafos: string[]; lista?: string[]; cierre?: string; leyenda?: string };

/** Fotos de la web anterior. Las de Pexels son de uso libre; las otras se toman del servidor de la web vieja. */
const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=940`;
export const IMAGENES = {
  fondoInicio: 'https://duyn491kcolsw.cloudfront.net/files/22/22u/22u9mx.jpg',
  fondoPie: 'https://duyn491kcolsw.cloudfront.net/files/1i/1iz/1izvsz.jpg',
  tiposDeCliente: 'https://duyn491kcolsw.cloudfront.net/files/1u/1uu/1uuzkx.jpg',
  reunion: pexels(7654131),
  escritorio: pexels(8962476),
  equipo: pexels(6779567),
  asesoramiento: pexels(6774452),
};

/** Videos de YouTube de la página de inicio (youtube-nocookie). El iframe manda el origen como Referer: sin eso YouTube muestra "Error 153". */
export const VIDEOS = ['sHNUtIYrDoM', 'FH0nCiiNGg4'];

/** Mapa de la oficina (Google Maps, sin clave). */
export const MAPA = 'https://www.google.com/maps?q=Charcas+3036,+Buenos+Aires&output=embed';

/** Portal de clientes (plataforma Imayiro, proyecto aparte). */
export const PORTAL = { nombre: 'Imayiro', url: 'https://imayiro.com.ar' };

/** Proveedores de servicios que se muestran en la portada, cada uno con su logo (en /public). */
export const PROVEEDORES = [
  { nombre: PORTAL.nombre, detalle: 'Contapower: inteligencia contable y tecnológica · Portal de clientes', url: PORTAL.url, logo: '/imayiro.png' },
];
