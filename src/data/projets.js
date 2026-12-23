import { asset } from '../utils/asset';

// Un projet = un portail sur la planète.
// demo : page ouverte pour de vrai dans la fenêtre. captures : galerie d'images.
const captures = (dossier, liste) =>
  liste.map(([fichier, legende]) => ({ url: asset(`/images/projets/${dossier}/${fichier}.webp`), legende }));

const GITHUB = 'https://github.com/Optiware/';

export const projets = [
  {
    id: 'flexidevis',
    titre: 'FlexiDevis',
    accroche: 'Devis et factures pour artisans et petites entreprises.',
    points: [
      'Lignes, TVA et remises calculées en direct',
      'Numérotation automatique, sans doublon',
      'Clients, produits et alerte de stock bas',
      'Export PDF, 4 modèles de mise en page',
    ],
    tech: ['PHP 8', 'Laravel 12', 'Alpine.js', 'Tailwind CSS', 'MySQL', 'Pest'],
    couleur: '#06b6d4',
    github: GITHUB + 'FlexiDevis',
    captures: captures('flexidevis', [
      ['tableau-de-bord', 'Tableau de bord'],
      ['documents', 'Devis et factures'],
      ['nouveau-devis', "Saisie d'un devis"],
      ['produits', 'Catalogue et stock'],
    ]),
  },
  {
    id: 'baie-3d',
    titre: 'Baie 3D',
    accroche: 'Préparer une baie serveur en 3D avant de la monter.',
    points: [
      "Équipements à l'échelle, à glisser d'un U à l'autre",
      'Puissance, poids et chaleur calculés',
      'Alertes : surcharge, collision, poids mal réparti',
      'Plan imprimable, import et export JSON',
    ],
    tech: ['React', 'TypeScript', 'Three.js', 'Vitest'],
    couleur: '#10b981',
    github: GITHUB + 'baie-3d',
    demo: asset('/demos/baie-3d/index.html'),
  },
  {
    id: 'codequest',
    titre: 'CodeQuest',
    accroche: 'Apprendre JavaScript, Python, C et C++ hors ligne.',
    points: [
      'Leçons, quiz et exercices corrigés par des tests',
      'C et C++ compilés par Clang en WebAssembly',
      'Algo Lab : algorithmes en schémas animés',
      'Monde 3D relié aux compétences',
    ],
    tech: ['Electron', 'React', 'Three.js', 'WebAssembly', 'Pyodide'],
    couleur: '#a855f7',
    github: GITHUB + 'codequest',
    captures: captures('codequest', [
      ['accueil', 'Accueil'],
      ['parcours', 'Parcours'],
      ['exercice-c', 'Exercice en C'],
      ['algo-lab', 'Algo Lab'],
      ['monde-3d', 'Monde 3D'],
    ]),
  },
  {
    id: 'plan-ip',
    titre: 'plan-ip',
    accroche: 'Découper un réseau IPv4 et sortir la configuration Cisco.',
    points: [
      'Découpage VLSM à partir des besoins',
      'Carte proportionnelle des adresses',
      'Configuration Cisco IOS et export CSV',
      'Exercices tirés au hasard et corrigés',
    ],
    tech: ['React', 'TypeScript', 'Vite', 'Vitest'],
    couleur: '#eab308',
    github: GITHUB + 'plan-ip',
    demo: asset('/demos/plan-ip/index.html'),
  },
  {
    id: 'pharmatrend',
    titre: 'PharmaTrend',
    accroche: 'Application mobile pour les pharmacies.',
    points: [
      "Marketplace de matériel d'occasion",
      'Tendances à faire glisser comme des cartes',
      'Messagerie en temps réel',
      'Connexion par jeton JWT, mots de passe bcrypt',
    ],
    tech: ['Expo', 'React Native', 'Express', 'Socket.IO', 'PostGIS'],
    couleur: '#ec4899',
    github: GITHUB + 'PharmaTrend',
    captures: captures('pharmatrend', [
      ['marketplace', 'Marketplace'],
      ['annonce', 'Annonce'],
      ['tendances', 'Tendances'],
      ['chat', 'Messagerie'],
    ]),
  },
  {
    id: 'log-vigie',
    titre: 'log-vigie',
    accroche: 'Repérer les attaques dans les journaux SSH.',
    points: [
      'Force brute et pulvérisation de mots de passe',
      'Connexion réussie après une attaque',
      'Rapport HTML autonome et export JSON',
      'Python seul, sans dépendance',
    ],
    tech: ['Python', 'unittest', 'SSH', 'Linux'],
    couleur: '#ef4444',
    github: GITHUB + 'log-vigie',
    demo: asset('/demos/log-vigie/index.html'),
  },
  {
    id: 'dcsit-games',
    titre: 'Campus IT',
    accroche: "Supervision des ressources IT d'un campus (concours DCSITGAMES).",
    points: [
      'CPU, stockage et réseau par application',
      'Évolution mensuelle et comparaison',
      'Pics de consommation signalés',
      'Interface en français et en anglais',
    ],
    tech: ['Laravel 12', 'MariaDB', 'Chart.js', 'Docker'],
    couleur: '#3b82f6',
    github: GITHUB + 'dcsit-games',
    captures: captures('dcsit-games', [
      ['vue-ensemble', "Vue d'ensemble"],
      ['top-applications', 'Top applications'],
      ['comparaison', 'Comparaison'],
      ['evolution', 'Évolution'],
    ]),
  },
  {
    id: 'stageradar',
    titre: 'StageRadar',
    accroche: "Suivi de recherche de stage et d'alternance.",
    points: [
      'Offres collectées toutes les 6 heures et notées',
      'Candidatures, relances et calendrier',
      'Générateur de CV par pays',
      'Installable sur Windows et Android',
    ],
    tech: ['React', 'Vite', 'Supabase', 'PWA'],
    couleur: '#f97316',
    github: GITHUB + 'stageradar',
    captures: captures('stageradar', [
      ['fil', 'Offres'],
      ['suivi', 'Candidatures'],
      ['calendrier', 'Calendrier'],
      ['cv', 'Générateur de CV'],
    ]),
  },
];

// Les autres lieux de la planète.
export const lieux = [
  { id: 'apropos', titre: 'À propos', action: 'Entrer dans la maison' },
  { id: 'competences', titre: 'Compétences', action: "Monter à l'observatoire" },
  { id: 'contact', titre: 'Contact', action: 'Ouvrir la boîte aux lettres' },
];
