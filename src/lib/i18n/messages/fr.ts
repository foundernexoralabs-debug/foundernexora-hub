// @polsia:user-owned — French. Machine-drafted from en.ts; not yet reviewed by a native speaker.
import type { ChromeMessages, HomeMessages } from './en';

export const chrome: ChromeMessages = {
  skipToContent: 'Aller au contenu',
  homeLabel: 'Accueil Renor',
  openMenu: 'Ouvrir le menu',
  newTab: '(s’ouvre dans un nouvel onglet)',
  more: 'Plus',
  language: 'Langue',
  scope:
    'L’accueil, le produit, les offres, la page À propos et les menus sont traduits. Les autres pages sont en anglais pour le moment.',
  englishOnly:
    'Cette page existe uniquement en anglais. Une autre langue ouvre sa page d’accueil traduite.',
  footerBlurb:
    'FounderLab conçoit Renor, l’espace de travail IA pour le chat, le code, les sites web et les projets, ainsi que le Renor Plugin Store et Zero to Proof, notre construction en public. Chaque produit affiche son statut réel.',
  followAndShop: 'Suivre et acheter',
  inPreview: 'Renor est en aperçu.',
  byCompany: 'par FounderLab',
  email: 'E-mail',
  nav: {
    Home: 'Accueil',
    Capabilities: 'Fonctionnalités',
    Integrations: 'Intégrations',
    'What’s new': 'Nouveautés',
    Plans: 'Offres',
    'Launch kit': 'Kit de lancement',
    'Shop on Renor Labs': 'Acheter sur Renor Labs',
    Projects: 'Projets',
    About: 'À propos',
    Contact: 'Contact',
    'Open Renor': 'Ouvrir Renor',
    'Become a tester': 'Devenir testeur',
    'Film storyboard': 'Storyboard du film',
    'Open the app': 'Ouvrir l’app',
    'How buying works': 'Comment acheter',
    'Renor Labs shop': 'Boutique Renor Labs',
    Privacy: 'Confidentialité',
    Terms: 'Conditions',
    'Billing and refunds': 'Facturation et remboursements',
    Accessibility: 'Accessibilité',
    Plugins: 'Plugins',
    Company: 'Entreprise',
    Legal: 'Mentions légales',
  },
};

export const home: HomeMessages = {
  metaTitle:
    'Renor par FounderLab — votre espace de travail intelligent pour créer, gérer et grandir',
  metaDescription:
    'Renor est un espace de travail IA conçu par FounderLab. Dites-lui ce que vous voulez faire : il planifie le travail, vous demande avant toute action importante, vérifie le résultat et le garde prêt sur votre ordinateur et votre téléphone.',
  heroBefore: 'Votre espace de travail intelligent pour ',
  heroAccent: 'créer, gérer et grandir.',
  heroAfter: '',
  heroLede:
    'Dites à Renor ce que vous voulez faire. Il planifie le travail, vous demande avant toute action importante, vérifie le résultat et le garde prêt sur votre ordinateur et votre téléphone.',
  openRenor: 'Ouvrir Renor',
  seeHow: 'Voir comment ça marche',
  startNote: 'Gratuit pour commencer, dans votre navigateur. Renor est en aperçu.',
  statusLink: 'Le statut de chaque fonctionnalité',
  inEnglish: 'en anglais',
  stageCaption: 'Le tableau de bord sur un ordinateur et sur un téléphone, un seul compte.',
  screensNote: 'Les écrans montrent l’app en anglais.',
  loopEyebrow: 'Un espace de travail connecté',
  loopTitle: 'Pas une collection d’outils. Un espace de travail qui mène le travail à bout.',
  loopLede:
    'Chaque objectif passe par les mêmes cinq étapes, quelle que soit la partie de Renor qui travaille. Les étapes qui ont besoin de votre accord attendent votre validation, sur n’importe quel appareil.',
  loop: {
    understand: {
      title: 'Comprend l’objectif',
      text: 'Vous dites ce que vous voulez avec vos propres mots. Renor détermine s’il s’agit d’une question, d’un plan, d’une création ou d’une modification.',
    },
    coordinate: {
      title: 'Coordonne le travail',
      text: 'Le chat, Code AI, le Website Builder, les notes et les tâches font partie d’un même espace de travail : la bonne partie prend l’étape suivante.',
    },
    execute: {
      title: 'Agit avec votre autorisation',
      text: 'Il fait le travail demandé. Les étapes qui ont besoin de votre accord attendent d’abord votre validation.',
    },
    verify: {
      title: 'Vérifie le résultat',
      text: 'Les créations sont vérifiées avant d’être déclarées terminées. Une vérification échouée est nommée, et la correction est à un clic.',
    },
    continue: {
      title: 'Assure la continuité',
      text: 'Projets, notes et tâches restent liés à votre compte : vous reprenez le travail là où il s’est arrêté, sur n’importe quel appareil.',
    },
  },
  workEyebrow: 'Ce qu’il fait aujourd’hui',
  workTitle: 'Des résultats, montrés sur de vrais écrans.',
  workLede: 'Chacun capturé sur {host} ({release}) le {date}.',
  workflows: {
    'build-app': {
      label: 'Créer une app',
      title: 'Décrivez une app. Obtenez-en une qui fonctionne, avec ses problèmes nommés.',
      text: 'Code AI écrit les fichiers, les exécute dans un aperçu en direct et compare le résultat à votre demande. Quand une vérification échoue, il dit laquelle et pourquoi.',
    },
    website: {
      label: 'Créer un site web',
      title:
        'Un site écrit à partir de vos propres informations, puis amélioré sur simple demande.',
      text: 'Le Website Builder transforme vos vrais services, tarifs et horaires en un site adaptatif, vérifie chaque section et accepte les modifications formulées simplement.',
    },
    workspace: {
      label: 'Projets, notes, tâches',
      title: 'Votre travail reste réuni et reprend là où il s’est arrêté.',
      text: 'Chaque site et chaque app que vous créez arrive dans Projets avec son état réel, à côté de vos notes et de vos tâches.',
    },
    continuity: {
      label: 'Du bureau au téléphone',
      title: 'Écrivez-le au bureau. Agissez depuis votre téléphone.',
      text: 'Renor fonctionne dans le navigateur de votre ordinateur et de votre téléphone, connecté au même compte.',
    },
    approvals: {
      label: 'Validations',
      title: 'Il demande avant d’agir.',
      text: 'Quand une demande enregistrerait, enverrait, publierait, supprimerait ou dépenserait quelque chose, Renor s’arrête et demande. Rien ne se passe tant que vous n’avez pas dit oui.',
    },
  },
  status: { live: 'Disponible', preview: 'Aperçu', planned: 'Prévu' },
  ctaEyebrow: 'Commencez ici',
  ctaTitle: 'Confiez un objectif à Renor.',
  ctaAccent: 'Gratuit pendant l’aperçu.',
  ctaLede:
    'Ouvrez Renor dans le navigateur de votre ordinateur ou de votre téléphone, ou devenez testeur et essayez les nouveautés en premier. Chaque fonctionnalité affiche son statut, pour savoir ce qui est prêt.',
  becomeTester: 'Devenir testeur',
  machineNote:
    'Cette page a été traduite de l’anglais par une machine et n’a pas encore été relue par un locuteur natif. Les noms de produits sont conservés tels quels.',
};
