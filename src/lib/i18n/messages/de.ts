// @polsia:user-owned — German. Machine-drafted from en.ts; not yet reviewed by a native speaker.
import type { ChromeMessages, HomeMessages } from './en';

export const chrome: ChromeMessages = {
  skipToContent: 'Zum Inhalt springen',
  homeLabel: 'Renor Startseite',
  openMenu: 'Menü öffnen',
  newTab: '(öffnet in einem neuen Tab)',
  more: 'Mehr',
  language: 'Sprache',
  scope:
    'Startseite, Produkt, Tarife, Über uns und die Menüs sind übersetzt. Die übrigen Seiten sind vorerst auf Englisch.',
  englishOnly:
    'Diese Seite gibt es nur auf Englisch. Eine andere Sprache öffnet die übersetzte Startseite.',
  footerBlurb:
    'FounderLab entwickelt Renor, den KI-Arbeitsbereich für Chat, Code, Websites und Projekte, dazu den Renor Plugin Store und Zero to Proof, unser öffentliches Bauprotokoll. Jedes Produkt zeigt seinen echten Stand.',
  followAndShop: 'Folgen und einkaufen',
  inPreview: 'Renor ist in der Vorschau.',
  byCompany: 'von FounderLab',
  email: 'E-Mail',
  nav: {
    Home: 'Startseite',
    Capabilities: 'Funktionen',
    Integrations: 'Integrationen',
    'What’s new': 'Neuigkeiten',
    Plans: 'Tarife',
    'Launch kit': 'Launch-Kit',
    'Shop on Renor Labs': 'Im Renor Labs Shop kaufen',
    Projects: 'Projekte',
    About: 'Über uns',
    Contact: 'Kontakt',
    'Open Renor': 'Renor öffnen',
    'Become a tester': 'Tester werden',
    'Film storyboard': 'Film-Storyboard',
    'Open the app': 'App öffnen',
    'How buying works': 'So funktioniert der Kauf',
    'Renor Labs shop': 'Renor Labs Shop',
    Privacy: 'Datenschutz',
    Terms: 'Nutzungsbedingungen',
    'Billing and refunds': 'Abrechnung und Erstattungen',
    Accessibility: 'Barrierefreiheit',
    Plugins: 'Plugins',
    Company: 'Unternehmen',
    Legal: 'Rechtliches',
  },
};

export const home: HomeMessages = {
  metaTitle:
    'Renor von FounderLab – Ihr intelligenter Arbeitsbereich zum Bauen, Verwalten und Wachsen',
  metaDescription:
    'Renor ist ein KI-Arbeitsbereich von FounderLab. Sagen Sie, was erledigt werden soll: Renor plant die Arbeit, fragt vor allem Folgenreichen nach, prüft das Ergebnis und hält es auf Computer und Smartphone bereit.',
  heroBefore: 'Ihr intelligenter Arbeitsbereich zum ',
  heroAccent: 'Bauen, Verwalten und Wachsen.',
  heroAfter: '',
  heroLede:
    'Sagen Sie Renor, was erledigt werden soll. Renor plant die Arbeit, fragt vor allem Folgenreichen nach, prüft das Ergebnis und hält es auf Ihrem Computer und Ihrem Smartphone bereit.',
  openRenor: 'Renor öffnen',
  seeHow: 'So funktioniert es',
  startNote: 'Kostenlos starten, direkt im Browser. Renor ist in der Vorschau.',
  statusLink: 'Der Stand jeder Funktion',
  inEnglish: 'auf Englisch',
  stageCaption: 'Das Dashboard auf dem Computer und auf dem Smartphone, ein Konto.',
  screensNote: 'Die Bildschirme zeigen die App auf Englisch.',
  loopEyebrow: 'Ein verbundener Arbeitsbereich',
  loopTitle: 'Keine Sammlung von Tools. Ein Arbeitsbereich, der die Arbeit zu Ende bringt.',
  loopLede:
    'Jedes Ziel durchläuft dieselben fünf Schritte, egal welcher Teil von Renor die Arbeit übernimmt. Schritte, die Ihr Ja brauchen, warten auf Ihre Freigabe – auf jedem Gerät.',
  loop: {
    understand: {
      title: 'Versteht das Ziel',
      text: 'Sie sagen in eigenen Worten, was Sie wollen. Renor erkennt, ob es eine Frage, ein Plan, ein Bauvorhaben oder eine Änderung ist.',
    },
    coordinate: {
      title: 'Koordiniert die Arbeit',
      text: 'Chat, Code AI, der Website Builder, Notizen und Aufgaben sind Teile eines Arbeitsbereichs, sodass jeweils der richtige den nächsten Schritt übernimmt.',
    },
    execute: {
      title: 'Handelt in Ihrem Auftrag',
      text: 'Renor erledigt die Arbeit, um die Sie gebeten haben. Schritte, die Ihr Ja brauchen, warten zuerst auf Ihre Freigabe.',
    },
    verify: {
      title: 'Prüft das Ergebnis',
      text: 'Ergebnisse werden geprüft, bevor sie als fertig gelten. Eine fehlgeschlagene Prüfung wird benannt, und die Korrektur ist nur einen Klick entfernt.',
    },
    continue: {
      title: 'Bleibt dran',
      text: 'Projekte, Notizen und Aufgaben bleiben in Ihrem Konto, sodass Sie dort weitermachen, wo die Arbeit aufgehört hat – auf jedem Gerät.',
    },
  },
  workEyebrow: 'Was Renor heute kann',
  workTitle: 'Ergebnisse, gezeigt auf echten Bildschirmen.',
  workLede: 'Jedes aufgenommen auf {host} ({release}) am {date}.',
  workflows: {
    'build-app': {
      label: 'Eine App bauen',
      title: 'Beschreiben Sie eine App. Sie bekommen eine, die läuft – mit benannten Problemen.',
      text: 'Code AI schreibt die Dateien, startet sie in einer Live-Vorschau und prüft das Ergebnis an Ihrer Anfrage. Schlägt eine Prüfung fehl, sagt es, welche und warum.',
    },
    website: {
      label: 'Eine Website erstellen',
      title: 'Eine Website aus Ihren eigenen Fakten, verbessert auf Zuruf.',
      text: 'Der Website Builder macht aus Ihren echten Leistungen, Preisen und Öffnungszeiten eine responsive Website, prüft jeden Abschnitt und nimmt Änderungen in einfachen Worten an.',
    },
    workspace: {
      label: 'Projekte, Notizen, Aufgaben',
      title: 'Ihre Arbeit bleibt zusammen und macht dort weiter, wo sie aufgehört hat.',
      text: 'Jede Website und jede App, die Sie erstellen, landet mit ihrem echten Stand in Projekte, neben Ihren Notizen und Aufgaben.',
    },
    continuity: {
      label: 'Vom Schreibtisch aufs Smartphone',
      title: 'Am Schreibtisch notieren. Vom Smartphone aus handeln.',
      text: 'Renor läuft im Browser auf Ihrem Computer und Ihrem Smartphone, angemeldet mit demselben Konto.',
    },
    approvals: {
      label: 'Freigaben',
      title: 'Renor fragt, bevor es handelt.',
      text: 'Wenn eine Anfrage etwas speichern, senden, veröffentlichen, löschen oder Geld ausgeben würde, hält Renor an und fragt. Nichts passiert, bevor Sie Ja sagen.',
    },
  },
  status: { live: 'Live', preview: 'Vorschau', planned: 'Geplant' },
  ctaEyebrow: 'Hier starten',
  ctaTitle: 'Geben Sie Renor ein Ziel.',
  ctaAccent: 'Kostenlos in der Vorschau.',
  ctaLede:
    'Öffnen Sie Renor im Browser auf Ihrem Computer oder Smartphone, oder werden Sie Tester und probieren Sie neue Teile zuerst aus. Jede Funktion zeigt ihren Stand, damit Sie wissen, was bereit ist.',
  becomeTester: 'Tester werden',
  machineNote:
    'Diese Seite wurde maschinell aus dem Englischen übersetzt und noch nicht von Muttersprachlern geprüft. Produktnamen bleiben unverändert.',
};
