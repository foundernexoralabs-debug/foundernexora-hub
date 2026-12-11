// @polsia:user-owned — Spanish. Machine-drafted from en.ts; not yet reviewed by a native speaker.
import type { PagesMessages } from './en';

export const pages: PagesMessages = {
  product: {
    metaTitle: 'Renor AI: un espacio de trabajo, del objetivo al resultado verificado',
    metaDescription:
      'Renor AI de FounderLab es un espacio de trabajo para chat, código, sitios web, notas y tareas. Crea apps y sitios, y después los comprueba con lo que pediste.',
    badge: 'Renor de FounderLab · En versión preliminar',
    heroBefore: 'Un espacio de trabajo, del objetivo al ',
    heroAccent: 'resultado verificado.',
    heroAfter: '',
    heroLede:
      'Renor es tu espacio de trabajo inteligente para crear, gestionar y crecer. El chat, Code AI, el Website Builder, Proyectos, Notas y Tareas funcionan como uno: Renor entiende el objetivo, hace el trabajo que permites, lo comprueba y lo deja listo para retomarlo.',
    becomeTester: 'Hazte tester',
    freeNote:
      'Gratis para empezar durante la versión preliminar. Sin tarjeta y sin plan de pago todavía.',
    inventedExample:
      'Harbour Lane Bikes es un ejemplo inventado, creado para pruebas, no un cliente.',
    whoEyebrow: 'Para quién es',
    whoTitle: 'Para quienes crean cosas y quieren seguir creándolas.',
    whoLede:
      'Renor encaja con el trabajo que empieza como una conversación y se convierte en algo real: una respuesta, una app, un sitio web, un plan al que vuelves.',
    audiences: [
      {
        title: 'Fundadores y creadores independientes',
        text: 'Pasa de una idea a una app o un sitio que funciona, y mantén juntos el plan, lo construido y las notas.',
      },
      {
        title: 'Pequeñas empresas',
        text: 'Un sitio escrito con tus precios y horarios reales, una herramienta para tu trabajo diario y respuestas que puedes comprobar.',
      },
      {
        title: 'Creadores y estudiantes',
        text: 'Investigación con fuentes, clips cortos de vídeos largos y código explicado mientras se escribe.',
      },
    ],
    howEyebrow: 'Cómo funciona',
    howTitle: 'Un mismo ciclo para cada objetivo, y tú decides lo que importa.',
    howLede:
      'Ya sea una pregunta, la planificación de un lanzamiento o una app, el trabajo pasa por los mismos cinco pasos. Los pasos que necesitan tu sí esperan tu aprobación.',
    featuresEyebrow: 'Todo Renor',
    featuresTitle: 'Lo que funciona hoy, lo que está en vista previa y lo que viene.',
    featuresLede:
      'Cada función muestra su estado real, comprobado en la app. Previsto significa que aún no está construido, y lo decimos.',
    featuresLink: 'Todas las funciones, sala por sala',
    limitsEyebrow: 'Límites conocidos',
    limitsTitle: 'Lo que todavía no puede hacer.',
    limitsLede: 'Dicho con claridad, para que decidas en qué confiar hoy.',
    limits: {
      chat: 'Las respuestas dependen del proveedor que conectes. Los modelos gratuitos disponibles por defecto manejan bien archivos y herramientas, pero aún no llegan al nivel de los asistentes más potentes en razonamiento difícil.',
      code: 'Probado en apps pequeñas y medianas, todavía no en proyectos grandes con muchas funciones. Python solo usa la biblioteca estándar. La publicación solo va a GitHub Pages.',
      builder:
        'Las fotos son las que tú añades: no hay banco de imágenes. La exportación es una descarga ZIP; la publicación en una dirección pública no está configurada. Revisa cada detalle antes de publicar: aún pueden colarse pequeñas frases inventadas.',
      'project-office':
        'Los plazos y la memoria aún se están probando en el uso diario, igual que las acciones de Notas y Tareas añadidas el 30 de noviembre. Las tareas en segundo plano necesitan un Mac vinculado y encendido.',
    },
    testersEyebrow: 'Testers',
    testersTitle: 'Ayuda a dar forma a Renor antes que nadie.',
    testersLede:
      'Los testers prueban las partes nuevas de Renor antes de que lleguen a todos y nos cuentan qué funciona y qué no.',
    testerPoints: [
      'El fundador lee cada solicitud y responde por correo.',
      'Sin pagos: Renor es gratis mientras está en versión preliminar.',
      '¿Quieres empezar ya? La versión web está abierta a todos.',
    ],
    testerForm: 'Cuéntanos qué quieres crear',
    openPreview: 'Abrir la versión web',
  },
  plans: {
    metaTitle: 'Planes de Renor: Free, Lifetime y Managed AI',
    metaDescription:
      'Planes de Renor AI: el chat, las llamadas en directo, tus propias claves y los modelos locales son gratis para todos. Lifetime cuesta 149 £ en un solo pago y aún no está a la venta.',
    eyebrow: 'Planes de Renor',
    title: 'Gratis para todos. Paga una vez por el trabajo más exigente.',
    lede: 'El chat, las llamadas en directo, tus propias claves y los modelos locales son gratis para todos. Lifetime desbloquea el trabajo más exigente, sin renovación ni factura mensual. La IA con tus propias claves la factura tu proveedor, nunca Renor.',
    signUp: 'Regístrate gratis',
    signUpNote: 'Abre Renor, donde creas tu cuenta gratuita.',
    nothingToBuy: 'Hoy no se puede comprar nada y no se pide ninguna tarjeta.',
    stateOpen: 'Abierto',
    stateNotOnSale: 'Aún no está a la venta',
    statePaused: 'En pausa',
    freeTitle: 'Gratis para todos, siempre',
    freeIncludes: [
      'Chat, conversación y llamadas en directo',
      'Tus propias claves de API',
      'Modelos locales, como Ollama o LM Studio',
    ],
    freeNote:
      'No se usan créditos cuando la respuesta viene de tu propia clave o de un modelo local.',
    lifetimeForWho: 'Para quienes crean mucho y quieren pagar una sola vez.',
    lifetimeHeadline: 'Un pago, sin renovación. Desbloquea el trabajo más exigente.',
    lifetimeSummary:
      'Code AI y el Website Builder sin el límite semanal, más proyectos, tareas en segundo plano en tu Mac y agentes trabajando en paralelo.',
    oneTime: '{price} en un solo pago',
    lifetimeLine:
      'Lifetime cuesta 149 £, en un solo pago. Aún no está a la venta: no se puede comprar nada hasta que el pago se haya verificado de principio a fin.',
    refund:
      'Pídelo en los 14 días siguientes al pago, desde la cuenta que pagó, y recibes el reembolso completo.',
    updates:
      'Las actualizaciones de las funciones que desbloquea Lifetime están incluidas, sin coste adicional.',
    notPaysTitle: 'Lo que Lifetime no paga',
    notPays: [
      'La IA con tus propias claves: tu proveedor te la factura directamente.',
      'Más IA alojada de Renor que el límite semanal que ya incluye Free.',
      'Computación en la nube, alojamiento o almacenamiento pagados por Renor.',
    ],
    managedHeading: 'Renor Managed AI · futuras suscripciones, en pausa',
    managedSummary:
      'Pro, Plus y Max son futuras suscripciones mensuales para un acceso gestionado a la IA alojada de Renor, con límites semanales claros. Mantienen sus precios aprobados y sus límites previstos, y están en pausa: la facturación recurrente está desactivada.',
    tiers: {
      pro: 'Para creadores y desarrolladores habituales.',
      plus: 'Para crear a diario y resolver problemas más difíciles.',
      max: 'Para trabajo intenso con varios proyectos.',
    },
    perMonth: 'al mes',
    pausedNotice:
      'Los planes mensuales Pro, Plus y Max están en pausa mientras Free y Lifetime van primero. El pago aún no está activo, así que no se puede comprar nada ni se cobra nada.',
    allowancesNote:
      'Los límites son previstos, no definitivos: las tarifas de créditos se publicarán antes de abrir la facturación.',
    fullPage: 'Límites, reglas y preguntas: la página completa de planes',
    billingLink: 'Facturación y reembolsos',
  },
  about: {
    metaTitle: 'Acerca de FounderLab',
    metaDescription:
      'FounderLab es una empresa tecnológica que crea Renor y herramientas prácticas basadas en IA, con un estado honesto para todo lo que hace.',
    aboutKicker: 'Acerca de',
    aboutTitle: 'Una pequeña empresa tecnológica que prefiere demostrar a prometer.',
    aboutLede:
      'FounderLab crea Renor, un espacio de trabajo con IA para quienes crean cosas, y una pequeña familia de proyectos relacionados. Todo lo que publicamos dice con claridad qué funciona hoy y qué todavía no.',
    whatKicker: 'Lo que hacemos',
    whatTitle: 'Una empresa, unos pocos proyectos centrados.',
    whatParagraphs: [
      'Renor es el producto principal: chat, programación, creación de sitios web y memoria de proyectos en un solo espacio de trabajo, con resultados que puedes comprobar. A su alrededor están el Plugin Store, con los kits digitales que creamos, y Zero to Proof, donde se construye en público.',
      'Estamos empezando. Renor está en versión preliminar, los primeros productos del Plugin Store aún no están a la venta, y lo decimos. Puedes seguir cada cambio público de este sitio web en GitHub.',
    ],
    seeProjects: 'Ver todos los proyectos',
    publicCode: 'Código público en GitHub',
    quote: 'Todo lo que publicamos dice con claridad qué funciona hoy y qué todavía no.',
    howKicker: 'Cómo trabajamos',
    howTitle: 'Las reglas detrás de todo lo que lanzamos.',
    howLede:
      'Internamente, un sistema de ingeniería que llamamos Company OS mantiene las tareas responsables, los cambios revisables y el conocimiento duradero. Es una herramienta para nosotros, no un producto a la venta.',
    principles: [
      {
        title: 'Pruebas antes de «terminado»',
        text: 'El trabajo cuenta cuando se ha probado y comprobado, no cuando se ha escrito.',
      },
      {
        title: 'Estado honesto',
        text: 'Cada producto y cada función dice si está disponible, en vista previa, en fase experimental o previsto.',
      },
      {
        title: 'Cambios pequeños y revisables',
        text: 'Mejoramos en pasos coherentes que se pueden revisar y revertir, no con reescrituras arriesgadas.',
      },
      {
        title: 'Tu trabajo sigue siendo tuyo',
        text: 'Los límites protegen el servicio. Nunca te impiden acceder a lo que has creado.',
      },
    ],
  },
};
