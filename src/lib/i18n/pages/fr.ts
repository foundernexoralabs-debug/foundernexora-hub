// @polsia:user-owned — French. Machine-drafted from en.ts; not yet reviewed by a native speaker.
import type { PagesMessages } from './en';

export const pages: PagesMessages = {
  product: {
    metaTitle: 'Renor AI — un espace de travail, de l’objectif au résultat vérifié',
    metaDescription:
      'Renor AI, par FounderLab, est un espace de travail pour le chat, le code, les sites web, les notes et les tâches. Il crée des apps et des sites, puis les vérifie par rapport à votre demande.',
    badge: 'Renor par FounderLab · En aperçu',
    heroBefore: 'Un espace de travail, de l’objectif au ',
    heroAccent: 'résultat vérifié.',
    heroAfter: '',
    heroLede:
      'Renor est votre espace de travail intelligent pour créer, gérer et grandir. Le chat, Code AI, le Website Builder, les projets, les notes et les tâches fonctionnent ensemble : Renor comprend l’objectif, fait le travail que vous autorisez, le vérifie et le garde prêt pour que vous puissiez reprendre.',
    becomeTester: 'Devenir testeur',
    freeNote: 'Gratuit pour commencer pendant l’aperçu. Pas de carte, pas encore d’offre payante.',
    inventedExample:
      'Harbour Lane Bikes est un exemple inventé, créé pour les tests, pas un client.',
    whoEyebrow: 'Pour qui',
    whoTitle: 'Pour celles et ceux qui créent, et veulent continuer à créer.',
    whoLede:
      'Renor convient au travail qui commence par une conversation et devient quelque chose de réel : une réponse, une app, un site, un plan auquel vous revenez.',
    audiences: [
      {
        title: 'Fondateurs et créateurs indépendants',
        text: 'Passez d’une idée à une app ou un site qui fonctionne, et gardez ensemble le plan, la réalisation et les notes.',
      },
      {
        title: 'Petites entreprises',
        text: 'Un site écrit à partir de vos vrais tarifs et horaires, un outil pour votre travail quotidien, et des réponses que vous pouvez vérifier.',
      },
      {
        title: 'Créateurs et apprenants',
        text: 'Des recherches avec sources, de courts extraits de longues vidéos, et du code expliqué au fur et à mesure.',
      },
    ],
    howEyebrow: 'Comment ça marche',
    howTitle: 'Une même boucle pour chaque objectif, et vous décidez de ce qui compte.',
    howLede:
      'Que vous posiez une question, planifiiez un lancement ou créiez une app, le travail passe par les mêmes cinq étapes. Les étapes qui ont besoin de votre accord attendent votre validation.',
    featuresEyebrow: 'Tout Renor',
    featuresTitle: 'Ce qui fonctionne aujourd’hui, ce qui est en aperçu, ce qui arrive.',
    featuresLede:
      'Chaque fonctionnalité affiche son statut réel, vérifié dans l’app. Prévu signifie pas encore construit, et nous le disons.',
    featuresLink: 'Toutes les fonctionnalités, espace par espace',
    limitsEyebrow: 'Limites connues',
    limitsTitle: 'Ce qu’il ne sait pas encore faire.',
    limitsLede: 'Dit clairement, pour que vous sachiez sur quoi compter aujourd’hui.',
    limits: {
      chat: 'Les réponses dépendent du fournisseur que vous connectez. Les modèles gratuits proposés par défaut gèrent bien les fichiers et les outils, mais n’atteignent pas encore le niveau des assistants les plus puissants sur le raisonnement difficile.',
      code: 'Éprouvé sur des apps petites et moyennes, pas encore sur de grands projets à nombreuses fonctionnalités. Python n’utilise que la bibliothèque standard. La publication se fait uniquement sur GitHub Pages.',
      builder:
        'Les photos sont celles que vous ajoutez : il n’y a pas de banque d’images. L’export est un téléchargement ZIP ; la publication à une adresse publique n’est pas en place. Vérifiez chaque détail avant de publier : de petites formulations inventées peuvent encore se glisser.',
      'project-office':
        'Les échéances et la mémoire sont encore éprouvées au quotidien, tout comme les actions des notes et des tâches ajoutées le 30 novembre. Les tâches en arrière-plan nécessitent un Mac associé et allumé.',
    },
    testersEyebrow: 'Testeurs',
    testersTitle: 'Façonnez Renor avant tout le monde.',
    testersLede:
      'Les testeurs essaient les nouvelles parties de Renor avant leur sortie et nous disent ce qui fonctionne et ce qui ne fonctionne pas.',
    testerPoints: [
      'Le fondateur lit chaque demande et répond par e-mail.',
      'Aucun paiement : Renor est gratuit pendant l’aperçu.',
      'Envie de commencer tout de suite ? L’aperçu web est ouvert à tous.',
    ],
    testerForm: 'Dites-nous ce que vous voulez créer',
    openPreview: 'Ouvrir l’aperçu web',
  },
  plans: {
    metaTitle: 'Offres Renor — Free, Lifetime et Managed AI',
    metaDescription:
      'Offres Renor AI : chat, appels en direct, vos propres clés et modèles locaux sont gratuits pour tous. Lifetime coûte 149 £ en une fois et n’est pas encore en vente.',
    eyebrow: 'Offres Renor',
    title: 'Gratuit pour tous. Payez une fois pour le travail plus exigeant.',
    lede: 'Chat, appels en direct, vos propres clés et modèles locaux sont gratuits pour tous. Lifetime débloque le travail plus exigeant, sans renouvellement ni facture mensuelle. L’IA utilisée avec vos propres clés est facturée par votre fournisseur, jamais par Renor.',
    signUp: 'S’inscrire gratuitement',
    signUpNote: 'Ouvre Renor, où vous créez votre compte gratuit.',
    nothingToBuy: 'Rien ne peut être acheté aujourd’hui, et aucune carte n’est demandée.',
    stateOpen: 'Ouvert',
    stateNotOnSale: 'Pas encore en vente',
    statePaused: 'En pause',
    freeTitle: 'Gratuit pour tous, toujours',
    freeIncludes: [
      'Chat, conversation et appels en direct',
      'Vos propres clés API',
      'Modèles locaux, comme Ollama ou LM Studio',
    ],
    freeNote:
      'Aucun crédit n’est utilisé lorsque la réponse vient de votre propre clé ou d’un modèle local.',
    lifetimeForWho: 'Pour celles et ceux qui créent beaucoup et veulent payer une fois.',
    lifetimeHeadline: 'Un paiement, sans renouvellement. Il débloque le travail plus exigeant.',
    lifetimeSummary:
      'Code AI et le Website Builder sans limite hebdomadaire, plus de projets, des tâches en arrière-plan sur votre Mac et des agents qui travaillent en parallèle.',
    oneTime: '{price} en une fois',
    lifetimeLine:
      'Lifetime coûte 149 £, payé une fois. Il n’est pas encore en vente : rien ne peut être acheté tant que le paiement n’a pas été vérifié de bout en bout.',
    refund:
      'Demandez-le dans les 14 jours suivant le paiement, depuis le compte qui a payé, et vous êtes intégralement remboursé.',
    updates:
      'Les mises à jour des fonctionnalités débloquées par Lifetime sont incluses, sans coût supplémentaire.',
    notPaysTitle: 'Ce que Lifetime ne paie pas',
    notPays: [
      'L’IA utilisée avec vos propres clés : votre fournisseur vous la facture directement.',
      'Plus d’IA hébergée par Renor que le quota hebdomadaire déjà inclus dans Free.',
      'Le calcul dans le cloud, l’hébergement ou le stockage payés par Renor.',
    ],
    managedHeading: 'Renor Managed AI · futurs abonnements, en pause',
    managedSummary:
      'Pro, Plus et Max sont de futurs abonnements mensuels pour un accès géré à l’IA hébergée de Renor, avec des quotas hebdomadaires clairs. Ils gardent leurs prix approuvés et leurs quotas prévus, et ils sont en pause : la facturation récurrente est désactivée.',
    tiers: {
      pro: 'Pour les créateurs et développeurs réguliers.',
      plus: 'Pour créer chaque jour et résoudre des problèmes plus difficiles.',
      max: 'Pour un travail intensif sur plusieurs projets.',
    },
    perMonth: 'par mois',
    pausedNotice:
      'Les offres mensuelles Pro, Plus et Max sont en pause, le temps que Free et Lifetime passent en premier. Le paiement n’est pas encore en ligne : rien ne peut être acheté et rien n’est facturé.',
    allowancesNote:
      'Les quotas sont prévus, pas définitifs : les tarifs des crédits seront publiés avant l’ouverture de la facturation.',
    fullPage: 'Quotas, limites et questions : la page complète des offres',
    billingLink: 'Facturation et remboursements',
  },
  about: {
    metaTitle: 'À propos de FounderLab',
    metaDescription:
      'FounderLab est une entreprise technologique qui conçoit Renor et des outils pratiques nés de l’IA, avec un statut honnête pour tout ce qu’elle fait.',
    aboutKicker: 'À propos',
    aboutTitle: 'Une petite entreprise technologique qui préfère prouver que promettre.',
    aboutLede:
      'FounderLab conçoit Renor, un espace de travail IA pour celles et ceux qui créent, ainsi qu’une petite famille de projets associés. Tout ce que nous publions dit clairement ce qui fonctionne aujourd’hui et ce qui ne fonctionne pas encore.',
    whatKicker: 'Ce que nous faisons',
    whatTitle: 'Une entreprise, quelques projets ciblés.',
    whatParagraphs: [
      'Renor est le produit phare : chat, code, création de sites et mémoire des projets dans un même espace de travail, avec des résultats vérifiables. Autour de lui, le Plugin Store pour les kits numériques que nous créons, et Zero to Proof, où la construction se fait en public.',
      'Nous débutons. Renor est en aperçu, les premiers produits du Plugin Store ne sont pas encore en vente, et nous le disons. Vous pouvez suivre chaque modification publique de ce site sur GitHub.',
    ],
    seeProjects: 'Voir tous les projets',
    publicCode: 'Code public sur GitHub',
    quote:
      'Tout ce que nous publions dit clairement ce qui fonctionne aujourd’hui et ce qui ne fonctionne pas encore.',
    howKicker: 'Notre façon de travailler',
    howTitle: 'Les règles derrière tout ce que nous livrons.',
    howLede:
      'En interne, un système d’ingénierie que nous appelons Company OS rend les tâches traçables, les modifications vérifiables et les connaissances durables. C’est un outil pour nous, pas un produit à vendre.',
    principles: [
      {
        title: 'Des preuves avant « terminé »',
        text: 'Un travail compte quand il a été testé et vérifié, pas quand il a été écrit.',
      },
      {
        title: 'Un statut honnête',
        text: 'Chaque produit et chaque fonctionnalité indique s’il est disponible, en aperçu, expérimental ou prévu.',
      },
      {
        title: 'Des changements petits et vérifiables',
        text: 'Nous progressons par étapes cohérentes, qui peuvent être relues et annulées, plutôt que par des réécritures risquées.',
      },
      {
        title: 'Votre travail reste le vôtre',
        text: 'Les limites protègent le service. Elles ne vous privent jamais de ce que vous avez créé.',
      },
    ],
  },
};
