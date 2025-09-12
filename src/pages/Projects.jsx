import React, { useState } from 'react';
import { ExternalLink, Github, X, ChevronLeft, ChevronRight, Calendar, Users, Code, Zap } from 'lucide-react';

const ProjectsSection = () => {
  const [expandedProject, setExpandedProject] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Données détaillées des projets (à modifier dans ce fichier)
  const projects = [
    {
      id: 1,
      title: 'E-commerce Platform',
      shortDescription: 'Plateforme e-commerce moderne avec React et Node.js',
      fullDescription: `Cette plateforme e-commerce complète a été développée en utilisant les dernières technologies web. Le projet inclut un système de gestion des produits, un panier d'achat interactif, un système de paiement sécurisé avec Stripe, et un panneau d'administration complet.

L'interface utilisateur a été conçue avec React et Tailwind CSS pour offrir une expérience utilisateur moderne et responsive. Le backend utilise Node.js avec Express et MongoDB pour la gestion des données.

Les fonctionnalités incluent la gestion des utilisateurs, la recherche avancée de produits, le filtrage par catégories, les avis clients, et un système de notifications en temps réel.`,
      tech: ['React', 'Node.js', 'MongoDB', 'Stripe', 'Express', 'Tailwind CSS'],
      images: [
        {
          url: '/src/assets/images/projets/ecommerce-1.jpg',
          alt: 'Page d\'accueil de la plateforme e-commerce',
          description: 'Interface principale avec carrousel de produits et navigation intuitive'
        },
        {
          url: '/src/assets/images/projets/ecommerce-2.jpg',
          alt: 'Page produit détaillée',
          description: 'Affichage détaillé d\'un produit avec galerie d\'images et options'
        },
        {
          url: '/src/assets/images/projets/ecommerce-3.jpg',
          alt: 'Panier d\'achat interactif',
          description: 'Interface de panier avec calcul dynamique et options de livraison'
        },
        {
          url: '/src/assets/images/projets/ecommerce-4.jpg',
          alt: 'Dashboard administrateur',
          description: 'Panneau d\'administration pour la gestion des produits et commandes'
        }
      ],
      features: [
        'Authentification sécurisée',
        'Panier d\'achat en temps réel',
        'Paiement Stripe intégré',
        'Gestion des stocks',
        'Notifications push',
        'Interface responsive'
      ],
      challenges: [
        'Optimisation des performances avec de nombreux produits',
        'Intégration sécurisée de Stripe',
        'Gestion d\'état complexe avec Redux'
      ],
      duration: '3 mois',
      team: '2 développeurs',
      github: 'https://github.com/renaze/ecommerce-platform',
      demo: 'https://ecommerce-demo.renaze.dev',
      status: 'En développement',
      color: 'from-blue-600 to-purple-600'
    },
    {
      id: 2,
      title: 'Task Manager App',
      shortDescription: 'Application de gestion de tâches avec interface intuitive',
      fullDescription: `Application de gestion de tâches développée avec Vue.js et Firebase, conçue pour améliorer la productivité des équipes. L'application propose un système de tableaux Kanban, la collaboration en temps réel, et des notifications intelligentes.

L'interface utilise Vue 3 avec Composition API pour une meilleure réactivité et maintenabilité. Firebase Firestore assure la synchronisation en temps réel entre tous les utilisateurs connectés.

Les fonctionnalités avancées incluent la création de projets, l'attribution de tâches, le suivi du temps, les commentaires collaboratifs, et des rapports de productivité détaillés.`,
      tech: ['Vue.js', 'Firebase', 'Tailwind CSS', 'Pinia', 'Vue Router'],
      images: [
        {
          url: '/src/assets/images/projets/taskmanager-1.jpg',
          alt: 'Dashboard principal de l\'application',
          description: 'Vue d\'ensemble des projets avec statistiques et activité récente'
        },
        {
          url: '/src/assets/images/projets/taskmanager-2.jpg',
          alt: 'Interface Kanban',
          description: 'Tableau Kanban avec drag & drop et filtres avancés'
        },
        {
          url: '/src/assets/images/projets/taskmanager-3.jpg',
          alt: 'Détail d\'une tâche',
          description: 'Modal de tâche avec commentaires, pièces jointes et historique'
        },
        {
          url: '/src/assets/images/projets/taskmanager-4.jpg',
          alt: 'Rapports et analytics',
          description: 'Dashboard analytique avec graphiques de productivité'
        }
      ],
      features: [
        'Tableaux Kanban interactifs',
        'Collaboration temps réel',
        'Suivi du temps intégré',
        'Notifications personnalisées',
        'Rapports de productivité',
        'Interface responsive'
      ],
      challenges: [
        'Synchronisation temps réel avec Firebase',
        'Optimisation des performances Vue 3',
        'Gestion des permissions utilisateur'
      ],
      duration: '2 mois',
      team: 'Solo',
      github: 'https://github.com/renaze/task-manager-vue',
      demo: 'https://tasks.renaze.dev',
      status: 'En développement',
      color: 'from-green-500 to-teal-500'
    },
    {
      id: 3,
      title: 'Weather Dashboard',
      shortDescription: 'Dashboard météo interactif avec données en temps réel',
      fullDescription: `Dashboard météorologique moderne développé avec React et intégrant plusieurs APIs météo pour fournir des prévisions précises et détaillées. L'application offre une visualisation interactive des données avec graphiques et cartes.

L'interface responsive utilise Chart.js pour les graphiques de tendances, Mapbox pour l'affichage cartographique, et React Query pour la gestion efficace des données API.

Les fonctionnalités incluent les prévisions sur 7 jours, les alertes météo, la géolocalisation automatique, l'historique des données, et la possibilité de suivre plusieurs villes simultanément.`,
      tech: ['React', 'Chart.js', 'Mapbox API', 'OpenWeather API', 'React Query'],
      images: [
        {
          url: '/src/assets/images/projets/weather-1.jpg',
          alt: 'Dashboard principal météo',
          description: 'Interface principale avec conditions actuelles et prévisions'
        },
        {
          url: '/src/assets/images/projets/weather-2.jpg',
          alt: 'Carte interactive',
          description: 'Carte météorologique avec couches de précipitations et températures'
        },
        {
          url: '/src/assets/images/projets/weather-3.jpg',
          alt: 'Graphiques de tendances',
          description: 'Analyses graphiques des tendances température et humidité'
        },
        {
          url: '/src/assets/images/projets/weather-4.jpg',
          alt: 'Interface mobile',
          description: 'Version mobile optimisée avec navigation gestuelle'
        }
      ],
      features: [
        'Prévisions 7 jours',
        'Cartes interactives',
        'Graphiques temps réel',
        'Alertes météo',
        'Multi-localisation',
        'Mode sombre/clair'
      ],
      challenges: [
        'Intégration multiple APIs météo',
        'Optimisation de la performance des graphiques',
        'Gestion du cache des données'
      ],
      duration: '1.5 mois',
      team: 'Solo',
      github: 'https://github.com/renaze/weather-dashboard',
      demo: 'https://weather.renaze.dev',
      status: 'En développement',
      color: 'from-cyan-500 to-blue-500'
    }
  ];

  const openProject = (project) => {
    setExpandedProject(project);
    setCurrentImageIndex(0);
  };

  const closeProject = () => {
    setExpandedProject(null);
    setCurrentImageIndex(0);
  };

  const nextImage = () => {
    if (expandedProject) {
      setCurrentImageIndex((prev) => 
        (prev + 1) % expandedProject.images.length
      );
    }
  };

  const prevImage = () => {
    if (expandedProject) {
      setCurrentImageIndex((prev) => 
        (prev - 1 + expandedProject.images.length) % expandedProject.images.length
      );
    }
  };

  const ProjectCard = ({ project }) => (
    <div
      className="relative bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden hover:border-blue-400 transition-all duration-300 transform hover:scale-105 cursor-pointer group"
      onClick={() => openProject(project)}
    >
      {/* Image / Header du projet */}
      <div className={`h-48 bg-gradient-to-br ${project.color} opacity-80 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300"></div>
        <div className="absolute top-4 right-4">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            project.status === 'Terminé' ? 'bg-green-600' : 'bg-orange-600'
          } text-white`}>
            {project.status}
          </span>
        </div>

        {/* 🔹 Bandeau si projet en développement */}
        {project.status === "En développement" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-10">
            <span className="text-white text-lg font-bold px-4 py-2 bg-orange-600 rounded-lg shadow-lg">
              🚧 En cours de développement
            </span>
          </div>
        )}
      </div>

      {/* Contenu du projet */}
      <div className={`p-6 ${project.status === "En développement" ? "blur-sm group-hover:blur-none transition" : ""}`}>
        <h3 className="text-xl font-bold text-white mb-3">{project.title}</h3>
        <p className="text-gray-300 mb-4 line-clamp-2">{project.shortDescription}</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {project.tech.slice(0, 3).map((tech, techIndex) => (
            <span
              key={techIndex}
              className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-sm"
            >
              {tech}
            </span>
          ))}
          {project.tech.length > 3 && (
            <span className="px-3 py-1 bg-gray-600/20 text-gray-400 rounded-full text-sm">
              +{project.tech.length - 3}
            </span>
          )}
        </div>
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            <a 
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors duration-200"
            >
              <ExternalLink size={16} />
              Demo
            </a>
            <a 
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors duration-200"
            >
              <Github size={16} />
              Code
            </a>
          </div>
          <span className="text-gray-400 text-sm">Cliquez pour détails</span>
        </div>
      </div>
    </div>
  );

  return (
    <section className="min-h-screen flex items-center py-20">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-5xl font-bold text-white text-center mb-16">Projets</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>

      {/* Modal projet en plein écran */}
      {expandedProject && (
        <div className="fixed inset-0 bg-black/95 z-50 overflow-y-auto">
          <div className="min-h-screen">
            {/* Header */}
            <div className="sticky top-0 bg-gray-900/90 backdrop-blur-sm border-b border-gray-700 p-4 z-10">
              <div className="max-w-6xl mx-auto flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-white">{expandedProject.title}</h2>
                  <div className="flex items-center gap-4 mt-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      expandedProject.status === 'Terminé' ? 'bg-green-600' : 'bg-orange-600'
                    } text-white`}>
                      {expandedProject.status}
                    </span>
                    <span className="text-gray-400 flex items-center gap-1">
                      <Calendar size={16} />
                      {expandedProject.duration}
                    </span>
                    <span className="text-gray-400 flex items-center gap-1">
                      <Users size={16} />
                      {expandedProject.team}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={closeProject}
                  className="text-gray-400 hover:text-white transition-colors duration-200 p-2"
                >
                  <X size={28} />
                </button>
              </div>
            </div>

            <div className="max-w-6xl mx-auto p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Galerie d'images */}
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden">
                    <img 
                      src={expandedProject.images[currentImageIndex]?.url}
                      alt={expandedProject.images[currentImageIndex]?.alt}
                      className="w-full h-96 object-cover"
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/800x600/374151/9CA3AF?text=${encodeURIComponent(expandedProject.title)}`;
                      }}
                    />
                    
                    {/* Navigation images */}
                    {expandedProject.images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors duration-200"
                        >
                          <ChevronLeft size={24} />
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors duration-200"
                        >
                          <ChevronRight size={24} />
                        </button>
                      </>
                    )}
                    
                    {/* Indicateurs */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                      {expandedProject.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                            currentImageIndex === index ? 'bg-white' : 'bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  
                  {/* Description de l'image */}
                  <p className="text-gray-400 text-sm text-center italic">
                    {expandedProject.images[currentImageIndex]?.description}
                  </p>
                  
                  {/* Miniatures */}
                  <div className="grid grid-cols-4 gap-2">
                    {expandedProject.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`relative rounded-lg overflow-hidden border-2 transition-colors duration-200 ${
                          currentImageIndex === index ? 'border-blue-400' : 'border-gray-600'
                        }`}
                      >
                        <img 
                          src={image.url}
                          alt={image.alt}
                          className="w-full h-20 object-cover"
                          onError={(e) => {
                            e.target.src = `https://via.placeholder.com/200x160/374151/9CA3AF?text=IMG`;
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Informations détaillées */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Code size={24} className="text-blue-400" />
                      Description
                    </h3>
                    <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                      {expandedProject.fullDescription}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Zap size={24} className="text-green-400" />
                      Fonctionnalités
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {expandedProject.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0"></span>
                          <span className="text-gray-300 text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Technologies</h3>
                    <div className="flex flex-wrap gap-2">
                      {expandedProject.tech.map((tech, index) => (
                        <span
                          key={index}
                          className="px-4 py-2 bg-blue-600/20 text-blue-400 rounded-lg border border-blue-600/30 text-sm"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Défis techniques</h3>
                    <ul className="space-y-2">
                      {expandedProject.challenges.map((challenge, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-gray-300 text-sm">{challenge}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <a 
                      href={expandedProject.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <ExternalLink size={20} />
                      Voir la démo
                    </a>
                    <a 
                      href={expandedProject.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <Github size={20} />
                      Code source
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProjectsSection;