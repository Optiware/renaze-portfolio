import React, { useState, useEffect } from "react";
import {
  ExternalLink,
  Terminal,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Users,
  Code,
  Zap,
  Check,
} from "lucide-react";
import FenetreProjet from "../components/FenetreProjet";
import { projets as tousLesProjets } from "../data/projets";
import { asset } from "../utils/asset";

const ProjectsSection = () => {
  const [expandedProject, setExpandedProject] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [projetOuvert, setProjetOuvert] = useState(null);

  // Projet unique : FlexiDevis (PPE)
  const projects = [
    {
      id: 1,
      title: "FlexiDevis (Projet PPE)",
      shortDescription:
        "Application web client léger de facturation modulaire.",
      fullDescription: `CONTEXTE : \nProjet Personnalisé Encadré (PPE). Création d'une solution de facturation SaaS capable de s'adapter à différents corps de métiers (Bâtiment, Service, Vente).\n\nOBJECTIFS :\n• Rendre l'interface modulaire selon le profil (Feature Switching).\n• Gérer le cycle de vie strict : Brouillon ➔ Validé ➔ Facture ➔ Payée.\n• Permettre la signature électronique sur écran tactile.\n\nRÉALISATIONS :\nDéveloppement complet en PHP 8 suivant une architecture MVC stricte. Gestion du DOM et des calculs en cascade (TVA, majorations, remises) en temps réel via JavaScript Vanilla. Mise en place de la signature via Canvas HTML5 et génération de documents avec FPDF/TCPDF. Base de données relationnelle sous MariaDB.`,
      tech: [
        "PHP 8",
        "Architecture MVC",
        "JavaScript Vanilla",
        "MariaDB",
        "Bootstrap 5",
        "HTML5 Canvas",
      ],
      images: [
        {
          url: asset("/images/projets/Project-1.png"),
          alt: "Dashboard",
          description: "Tableau de bord et indicateurs de performance",
        },
        {
          url: asset("/images/projets/Project-2.png"),
          alt: "Liste des documents",
          description: "Gestion du cycle de vie des documents",
        },
        {
          url: asset("/images/projets/Project-3.png"),
          alt: "Gestion de stock",
          description: "Suivi du catalogue et des niveaux de stock",
        },
        {
          url: asset("/images/projets/Project-4.png"),
          alt: "Liste des clients",
          description: "Carnet d'adresses et gestion des tiers",
        },
      ],
      features: [
        "Modularité métier dynamique",
        "Calculs financiers complexes en temps réel",
        "Signature électronique client",
        "Génération automatique de PDF",
      ],
      challenges: [
        "Sécurisation des données (Bcrypt/Argon2)",
        "Algorithmique des calculs en cascade",
        "Respect du pattern MVC en PHP natif",
      ],
      duration: "Projet Annuel (PPE)",
      team: "En autonomie",
      github: "https://github.com/Optiware/FlexiDevis",
      status: "Terminé",
      color: "from-blue-600 to-cyan-500",
    },
  ];

  const openProject = (project) => {
    setExpandedProject(project);
    setCurrentImageIndex(0);
  };

  const closeProject = () => {
    setExpandedProject(null);
    setCurrentImageIndex(0);
  };

  // Ferme la fenêtre du projet avec la touche Échap
  useEffect(() => {
    if (!expandedProject) return;
    const surTouche = (e) => {
      if (e.key === "Escape") setExpandedProject(null);
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [expandedProject]);

  const nextImage = () => {
    if (expandedProject) {
      setCurrentImageIndex(
        (prev) => (prev + 1) % expandedProject.images.length,
      );
    }
  };

  const prevImage = () => {
    if (expandedProject) {
      setCurrentImageIndex(
        (prev) =>
          (prev - 1 + expandedProject.images.length) %
          expandedProject.images.length,
      );
    }
  };

  const ProjectCard = ({ project }) => (
    <div
      className="relative bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden hover:border-blue-400 transition-all duration-300 transform hover:scale-105 cursor-pointer flex flex-col h-full shadow-xl hover:shadow-blue-500/20"
      onClick={() => openProject(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && openProject(project)}
    >
      <div
        className={`h-48 bg-gradient-to-br ${project.color} opacity-80 relative flex-shrink-0 flex items-center justify-center`}
      >
        <div className="absolute top-4 right-4 z-10">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${project.status === "Terminé" ? "bg-green-600" : "bg-orange-600"} text-white shadow-md uppercase tracking-wider`}
          >
            {project.status}
          </span>
        </div>
        <h3 className="text-white font-black text-3xl z-10 opacity-40 tracking-widest uppercase">
          {project.title.split(" ")[0]}
        </h3>
      </div>

      <div className="p-8 flex flex-col flex-grow">
        <h3 className="text-2xl font-bold text-white mb-3">{project.title}</h3>
        <p className="text-gray-300 mb-6 flex-grow leading-relaxed">
          {project.shortDescription}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {project.tech.map((tech, idx) => (
            <span
              key={idx}
              className="px-3 py-1.5 bg-blue-600/20 text-blue-400 rounded-lg text-xs font-medium border border-blue-500/20"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <section className="min-h-screen flex flex-col py-24 bg-[#111827]">
      <div className="max-w-6xl mx-auto px-6 w-full">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4 tracking-tight">
            Projet Phare
          </h2>
          <div className="w-24 h-1.5 bg-blue-500 rounded-full mx-auto"></div>
          <p className="text-gray-400 mt-6 text-lg">
            Découvrez la solution SaaS développée dans le cadre de mon PPE.
          </p>
        </div>

        {/* Conteneur centré pour un seul projet */}
        <div className="flex justify-center w-full">
          <div className="w-full max-w-xl">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 w-full mt-20">
        <h3 className="text-2xl font-bold text-white mb-6">Mes autres projets</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tousLesProjets
            .filter((p) => p.id !== "flexidevis")
            .map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProjetOuvert(p)}
                className="text-left p-6 rounded-xl bg-gray-800/60 border border-gray-700 hover:border-blue-400 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-lg font-bold text-white">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.couleur }} />
                  {p.titre}
                </span>
                <span className="block mt-2 text-gray-300 text-sm">{p.accroche}</span>
              </button>
            ))}
        </div>
      </div>
      {projetOuvert && (
        <div className="fixed inset-0 z-[60] bg-black/80">
          <FenetreProjet projet={projetOuvert} onFermer={() => setProjetOuvert(null)} />
        </div>
      )}

      {/* MODAL DU PROJET (Ouverture au clic) */}
      {expandedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedProject.title}
          onClick={closeProject}
          className="fixed inset-0 bg-black/95 z-50 overflow-y-auto p-4 md:p-8 flex justify-center items-start"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-gray-900 rounded-2xl border border-gray-700 mt-4 md:mt-10 overflow-hidden shadow-2xl animate-fadeInUp"
          >
            <div className="flex justify-between items-center p-6 border-b border-gray-800 bg-gray-950/50">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white">
                  {expandedProject.title}
                </h2>
                <div className="flex flex-wrap items-center gap-4 mt-3">
                  <span className="text-gray-400 flex items-center gap-1.5 text-sm bg-gray-800 px-3 py-1 rounded-md">
                    <Calendar size={16} className="text-blue-400" />{" "}
                    {expandedProject.duration}
                  </span>
                  <span className="text-gray-400 flex items-center gap-1.5 text-sm bg-gray-800 px-3 py-1 rounded-md">
                    <Users size={16} className="text-purple-400" />{" "}
                    {expandedProject.team}
                  </span>
                </div>
              </div>
              <button
                onClick={closeProject}
                aria-label="Fermer"
                className="text-gray-400 hover:text-red-400 p-2 transition-colors bg-gray-800 rounded-full hover:bg-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Colonne des images */}
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden bg-gray-800 border border-gray-700 shadow-lg group">
                    <img
                      src={expandedProject.images[currentImageIndex]?.url}
                      alt={expandedProject.images[currentImageIndex]?.alt}
                      className="w-full h-64 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/800x600/1f2937/9CA3AF?text=${encodeURIComponent(expandedProject.images[currentImageIndex]?.alt || "Image non trouvée")}`;
                      }}
                    />
                    {expandedProject.images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          aria-label="Image précédente"
                          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/60 hover:bg-blue-600 text-white p-2.5 rounded-full transition-colors backdrop-blur-sm"
                        >
                          <ChevronLeft size={24} />
                        </button>
                        <button
                          onClick={nextImage}
                          aria-label="Image suivante"
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/60 hover:bg-blue-600 text-white p-2.5 rounded-full transition-colors backdrop-blur-sm"
                        >
                          <ChevronRight size={24} />
                        </button>
                      </>
                    )}
                  </div>
                  <div className="bg-gray-800/50 py-3 px-4 rounded-lg text-center border border-gray-700/50">
                    <p className="text-blue-300 text-sm font-bold">
                      {expandedProject.images[currentImageIndex]?.alt}
                    </p>
                    <p className="text-gray-400 text-xs mt-1.5">
                      {expandedProject.images[currentImageIndex]?.description}
                    </p>
                  </div>

                  {expandedProject.images.length > 1 && (
                    <div className="flex gap-2 justify-center mt-4">
                      {expandedProject.images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          aria-label={`Image ${idx + 1}`}
                          className={`w-3 h-3 rounded-full transition-all ${currentImageIndex === idx ? "bg-blue-500 w-6" : "bg-gray-600 hover:bg-gray-500"}`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Colonne des textes */}
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2 border-b border-gray-800 pb-2">
                      <Code size={20} className="text-blue-400" /> Fiche de
                      Synthèse
                    </h3>
                    <p className="text-gray-300 whitespace-pre-line leading-relaxed text-sm md:text-base">
                      {expandedProject.fullDescription}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Zap size={20} className="text-yellow-400" />{" "}
                      Fonctionnalités Clés
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {expandedProject.features.map((f, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-gray-300 text-sm bg-gray-800/40 p-2.5 rounded-lg border border-gray-700/50"
                        >
                          <Check
                            size={16}
                            className="text-green-400 mt-0.5 flex-shrink-0"
                          />{" "}
                          <span className="leading-snug">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-3">
                      Stack Technique
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {expandedProject.tech.map((t, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 bg-blue-900/20 text-blue-300 rounded-lg border border-blue-700/30 text-sm font-medium shadow-sm"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6 border-t border-gray-800">
                    {expandedProject.demo && (
                      <a
                        href={expandedProject.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-center font-medium flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-blue-500/25"
                      >
                        <ExternalLink size={18} /> Démo en ligne
                      </a>
                    )}
                    <a
                      href={expandedProject.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-center font-medium flex items-center justify-center gap-2 border border-gray-600 transition-all"
                    >
                      <Terminal size={18} /> Code Source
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
