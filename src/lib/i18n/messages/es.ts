// @polsia:user-owned — Spanish. Machine-drafted from en.ts; not yet reviewed by a native speaker.
import type { ChromeMessages, HomeMessages } from './en';

export const chrome: ChromeMessages = {
  skipToContent: 'Saltar al contenido',
  homeLabel: 'Inicio de Renor',
  openMenu: 'Abrir menú',
  newTab: '(se abre en una pestaña nueva)',
  more: 'Más',
  language: 'Idioma',
  scope:
    'El inicio, el producto, los planes, la página Acerca de y los menús están traducidos. Las demás páginas están en inglés por ahora.',
  englishOnly: 'Esta página solo está en inglés. Otro idioma abre su página de inicio traducida.',
  footerBlurb:
    'FounderLab crea Renor, el espacio de trabajo con IA para chat, código, sitios web y proyectos, junto con Renor Plugin Store y Zero to Proof, nuestra construcción en público. Cada producto muestra su estado real.',
  followAndShop: 'Seguir y comprar',
  inPreview: 'Renor está en versión preliminar.',
  byCompany: 'de FounderLab',
  email: 'Correo',
  nav: {
    Home: 'Inicio',
    Capabilities: 'Funciones',
    Integrations: 'Integraciones',
    'What’s new': 'Novedades',
    Plans: 'Planes',
    'Launch kit': 'Kit de lanzamiento',
    'Shop on Renor Labs': 'Comprar en Renor Labs',
    Projects: 'Proyectos',
    About: 'Acerca de',
    Contact: 'Contacto',
    'Open Renor': 'Abrir Renor',
    'Become a tester': 'Hazte tester',
    'Film storyboard': 'Guion gráfico del vídeo',
    'Open the app': 'Abrir la app',
    'How buying works': 'Cómo funciona la compra',
    'Renor Labs shop': 'Tienda Renor Labs',
    Privacy: 'Privacidad',
    Terms: 'Términos',
    'Billing and refunds': 'Facturación y reembolsos',
    Accessibility: 'Accesibilidad',
    Plugins: 'Plugins',
    Company: 'Empresa',
    Legal: 'Legal',
  },
};

export const home: HomeMessages = {
  metaTitle:
    'Renor de FounderLab: tu espacio de trabajo inteligente para crear, gestionar y crecer',
  metaDescription:
    'Renor es un espacio de trabajo con IA de FounderLab. Dile qué quieres hacer: planifica el trabajo, pregunta antes de cualquier paso importante, comprueba el resultado y lo deja listo en tu ordenador y tu teléfono.',
  heroBefore: 'Tu espacio de trabajo inteligente para ',
  heroAccent: 'crear, gestionar y crecer.',
  heroAfter: '',
  heroLede:
    'Dile a Renor qué quieres hacer. Planifica el trabajo, pregunta antes de cualquier paso importante, comprueba el resultado y lo deja listo en tu ordenador y tu teléfono.',
  openRenor: 'Abrir Renor',
  seeHow: 'Mira cómo funciona',
  startNote: 'Gratis para empezar, en tu navegador. Renor está en versión preliminar.',
  statusLink: 'El estado de cada función',
  inEnglish: 'en inglés',
  stageCaption: 'El panel en un ordenador y en un teléfono, con una sola cuenta.',
  screensNote: 'Las pantallas muestran la app en inglés.',
  loopEyebrow: 'Un espacio de trabajo conectado',
  loopTitle:
    'No es un conjunto de herramientas. Es un espacio de trabajo que lleva el trabajo hasta el final.',
  loopLede:
    'Cada objetivo pasa por los mismos cinco pasos, sea cual sea la parte de Renor que trabaje. Los pasos que necesitan tu sí esperan tu aprobación, en cualquier dispositivo.',
  loop: {
    understand: {
      title: 'Entiende el objetivo',
      text: 'Dices lo que quieres con tus propias palabras. Renor determina si es una pregunta, un plan, algo que construir o un cambio.',
    },
    coordinate: {
      title: 'Coordina el trabajo',
      text: 'El chat, Code AI, el Website Builder, las notas y las tareas forman parte de un mismo espacio de trabajo, así que la parte adecuada da el siguiente paso.',
    },
    execute: {
      title: 'Actúa con tu autorización',
      text: 'Hace el trabajo que pediste. Los pasos que necesitan tu sí esperan primero tu aprobación.',
    },
    verify: {
      title: 'Verifica el resultado',
      text: 'Lo construido se comprueba antes de darlo por terminado, y si una comprobación falla se indica cuál, con la corrección a un clic.',
    },
    continue: {
      title: 'Mantiene la continuidad',
      text: 'Los proyectos, las notas y las tareas se quedan en tu cuenta, así que retomas el trabajo donde se quedó, en cualquier dispositivo.',
    },
  },
  workEyebrow: 'Lo que hace hoy',
  workTitle: 'Resultados, mostrados en pantallas reales.',
  workLede: 'Cada uno capturado en {host} ({release}) el {date}.',
  workflows: {
    'build-app': {
      label: 'Crear una app',
      title: 'Describe una app. Obtén una que funciona, con sus problemas señalados.',
      text: 'Code AI escribe los archivos, los ejecuta en una vista previa en vivo y compara el resultado con lo que pediste. Cuando una comprobación falla, dice cuál y por qué.',
    },
    website: {
      label: 'Crear un sitio web',
      title: 'Un sitio web escrito con tus propios datos y mejorado con solo pedirlo.',
      text: 'El Website Builder convierte tus servicios, precios y horarios reales en un sitio adaptable, comprueba cada sección y acepta cambios pedidos con palabras sencillas.',
    },
    workspace: {
      label: 'Proyectos, notas, tareas',
      title: 'Tu trabajo se mantiene unido y continúa donde se quedó.',
      text: 'Cada sitio y cada app que creas llega a Proyectos con su estado real, junto a tus notas y tareas.',
    },
    continuity: {
      label: 'Del escritorio al teléfono',
      title: 'Escríbelo en el escritorio. Actúa desde el teléfono.',
      text: 'Renor funciona en el navegador de tu ordenador y de tu teléfono, con la misma cuenta.',
    },
    approvals: {
      label: 'Aprobaciones',
      title: 'Pregunta antes de actuar.',
      text: 'Cuando una petición guardaría, enviaría, publicaría, borraría o gastaría algo, Renor se detiene y pregunta. No pasa nada hasta que dices que sí.',
    },
  },
  status: { live: 'Disponible', preview: 'Vista previa', planned: 'Previsto' },
  ctaEyebrow: 'Empieza aquí',
  ctaTitle: 'Dale a Renor un objetivo.',
  ctaAccent: 'Gratis durante la versión preliminar.',
  ctaLede:
    'Abre Renor en el navegador de tu ordenador o de tu teléfono, o hazte tester y prueba antes que nadie las partes nuevas. Cada función muestra su estado, para que sepas qué está listo.',
  becomeTester: 'Hazte tester',
  machineNote:
    'Esta página se tradujo del inglés de forma automática y aún no la ha revisado un hablante nativo. Los nombres de los productos se mantienen tal cual.',
};
