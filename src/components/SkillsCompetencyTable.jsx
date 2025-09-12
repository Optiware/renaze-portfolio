import React, { useState, useCallback } from 'react';
import { X, CheckCircle, Star, Code, Database, Smartphone, Globe, FileText, Upload, ChevronLeft, ChevronRight, Play, Pause, ZoomIn, ZoomOut, Download, AlertCircle } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configuration de pdf.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

// Composant Lecteur PDF pour le tableau des compétences
const TableauPDFViewer = ({ isOpen, onClose }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useIframe, setUseIframe] = useState(false);
  
  const pdfUrl = "/documents/tableau-competences.pdf"; // Chemin vers votre tableau PDF
  
  const onDocumentLoadSuccess = useCallback(({ numPages }) => {
    setNumPages(numPages);
    setLoading(false);
    setError(null);
  }, []);

  const onDocumentLoadError = useCallback((error) => {
    console.error('Erreur de chargement PDF:', error);
    setError('Impossible de charger le PDF avec react-pdf');
    setLoading(false);
    setUseIframe(true);
  }, []);

  const goToPrevPage = () => {
    setPageNumber(prev => Math.max(1, prev - 1));
  };

  const goToNextPage = () => {
    setPageNumber(prev => Math.min(numPages, prev + 1));
  };

  const zoomIn = () => {
    setScale(prev => Math.min(2.0, prev + 0.2));
  };

  const zoomOut = () => {
    setScale(prev => Math.max(0.5, prev - 0.2));
  };

  const resetZoom = () => {
    setScale(1.0);
  };

  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
      {/* Header avec contrôles */}
      <div className="flex justify-between items-center p-4 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <h3 className="text-white font-bold text-lg">Tableau de Compétences Officiel</h3>
          {!useIframe && numPages && (
            <span className="text-gray-300 text-sm">
              Page {pageNumber} sur {numPages}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {!useIframe && numPages && (
            <>
              <button 
                onClick={goToPrevPage}
                disabled={pageNumber <= 1}
                className="text-white hover:text-blue-400 p-2 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Page précédente"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={goToNextPage}
                disabled={pageNumber >= numPages}
                className="text-white hover:text-blue-400 p-2 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Page suivante"
              >
                <ChevronRight size={20} />
              </button>
              <div className="h-6 w-px bg-gray-600 mx-2"></div>
            </>
          )}
          
          <button 
            onClick={zoomOut}
            className="text-white hover:text-blue-400 p-2"
            title="Dézoomer"
          >
            <ZoomOut size={20} />
          </button>
          <button
            onClick={resetZoom}
            className="text-white hover:text-blue-400 px-3 py-1 text-sm border border-gray-600 rounded"
            title="Réinitialiser le zoom"
          >
            {Math.round(scale * 100)}%
          </button>
          <button 
            onClick={zoomIn}
            className="text-white hover:text-blue-400 p-2"
            title="Zoomer"
          >
            <ZoomIn size={20} />
          </button>
          
          <div className="h-6 w-px bg-gray-600 mx-2"></div>
          
          <a 
            href={pdfUrl} 
            download="Tableau_Competences_BTS_SIO.pdf"
            className="text-blue-400 hover:text-blue-300 p-2"
            title="Télécharger"
          >
            <Download size={20} />
          </a>
          <button 
            onClick={onClose}
            className="text-white hover:text-red-400 p-2"
            title="Fermer"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Contenu du PDF */}
      <div className="flex-1 overflow-auto bg-gray-100 flex justify-center items-start p-4">
        {loading && !useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-gray-600">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p>Chargement du tableau PDF...</p>
          </div>
        )}

        {error && !useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-red-600 bg-red-50 p-8 rounded-lg">
            <AlertCircle size={48} className="mb-4" />
            <p className="text-center mb-4">{error}</p>
            <p className="text-sm text-gray-600 text-center mb-4">
              Le fichier doit être placé dans : <code>public/documents/tableau-competences.pdf</code>
            </p>
            <button
              onClick={() => setUseIframe(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Essayer avec iframe
            </button>
          </div>
        )}

        {/* Affichage avec react-pdf */}
        {!useIframe && (
          <div className="bg-white shadow-lg">
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading=""
              error=""
            >
              <Page
                pageNumber={pageNumber}
                scale={scale}
                renderTextLayer={true}
                renderAnnotationLayer={true}
              />
            </Document>
          </div>
        )}

        {/* Fallback avec iframe */}
        {useIframe && (
          <div className="w-full h-full flex justify-center">
            <iframe 
              src={pdfUrl}
              className="w-full max-w-4xl h-full border-0 bg-white shadow-lg"
              style={{ 
                transform: `scale(${scale})`, 
                transformOrigin: 'top center',
                minHeight: '600px'
              }}
              title="Tableau de Compétences BTS SIO"
              onLoad={() => setLoading(false)}
              onError={() => setError('Impossible de charger le PDF')}
            />
          </div>
        )}

        {error && useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-red-600">
            <AlertCircle size={48} className="mb-4" />
            <p className="text-center mb-4">Impossible de charger le PDF</p>
            <p className="text-sm text-gray-600 text-center mb-4">
              Vérifiez que le fichier PDF existe à : <code>{pdfUrl}</code>
            </p>
            <div className="flex gap-4">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Ouvrir dans un nouvel onglet
              </a>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const SkillsCompetencyTable = () => {
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Données des compétences avec images locales
  const competencies = [
    {
      category: "Gérer le patrimoine informatique",
      icon: <Database className="text-blue-400" size={20} />,
      skills: [
        {
          name: "Recenser et identifier les ressources numériques",
          levels: {
            "Non acquise": false,
            "Non maîtrise": false,
            "Maîtrise partielle": false,
            "Bonne maîtrise": true,
            "Excellente maîtrise": false
          },
          proofs: [
            {
              type: "title",
              content: "Mise en place de l'environnement Docker"
            },
            {
              type: "paragraph",
              content: "Installation et configuration de Docker et Docker Compose pour lancer les services nécessaires (PHP, Nginx, MySQL, Node.js). Création et adaptation des fichiers .env et .env.db afin de permettre à Laravel de communiquer avec la base de données. Résolution d'erreurs liées à l'initialisation des conteneurs."
            },
            {
              type: "image",
              content: "/images/preuves/docker-nginx.png",
              alt: "Configuration Docker avec conteneurs PHP, MySQL et Nginx"
            },
            
            {
              type: "title",
              content: "Analyse de l'architecture du projet"
            },
            {
              type: "paragraph",
              content: "Étude des répertoires Laravel (contrôleurs, routes, vues Blade) et des fichiers React afin de comprendre la logique MVC et les interactions entre back-end et front-end dans l'application Sty-Institute."
            },
            {
              type: "image",
              content: "/images/preuves/architecture.png",
              alt: "Structure MVC Laravel avec contrôleurs et vues Blade"
            }
          ],
          color: "from-indigo-500 to-blue-700"
        }
      ]
    },
    {
      category: "Répondre aux incidents et aux demandes d'assistance",
      icon: <Code className="text-green-400" size={20} />,
      skills: [
        {
          name: "Traiter des demandes concernant les services applicatifs",
          levels: {
            "Non acquise": false,
            "Non maîtrise": false,
            "Maîtrise partielle": true,
            "Bonne maîtrise": false,
            "Excellente maîtrise": false
          },
          proofs: [
            {
              type: "title",
              content: "Correction d'une erreur MySQL avec Docker"
            },
            {
              type: "paragraph",
              content: "Lors du premier lancement de l'application, une erreur de connexion MySQL (SQLSTATE[HY000]) empêchait Laravel de fonctionner. Après analyse des logs et ajustement du fichier .env.db, j'ai identifié que l'initialisation de MySQL était trop lente par rapport à Laravel. J'ai résolu ce problème en redémarrant et réordonnant les services Docker, permettant ainsi l'exécution normale de l'application."
            },
            {
              type: "image",
              content: "/images/preuves/erreur-docker.png",
              alt: "Logs Docker et résolution de l'erreur MySQL SQLSTATE"
            },
            {
              type: "image",
              content: "/images/preuves/docker-compose-node-correction.png",
              alt: "Configuration docker-compose."
            },
          ],
          color: "from-purple-500 to-pink-500"
        }
      ]
    },
    {
      category: "Développer la présence en ligne de l'organisation",
      icon: <Globe className="text-emerald-400" size={20} />,
      skills: [
        {
          name: "Participer au développement d'une application web",
          levels: {
            "Non acquise": false,
            "Non maîtrise": false,
            "Maîtrise partielle": false,
            "Bonne maîtrise": true,
            "Excellente maîtrise": false
          },
          proofs: [
            {
              type: "title",
              content: "Développement avec Laravel Blade"
            },
            {
              type: "paragraph",
              content: "Développement d'une fonctionnalité affichant les formations selon deux catégories (cours obligatoires et facultatifs). Adaptation du contrôleur Laravel pour filtrer les données et modification de la vue Blade afin d'organiser les formations par sections distinctes. Cela a permis de rendre l'interface plus claire pour les utilisateurs."
            },
            {
              type: "image",
              content: "/images/preuves/blade-formation.png",
              alt: "Interface Sty-Institute avec catégories de formations"
            },
            {
              type: "image",
              content: "/images/preuves/controller-formation.png",
              alt: "Interface Sty-Institute avec catégories de formations"
            },
            {
              type: "title",
              content: "Création de composants React"
            },
            {
              type: "paragraph",
              content: "Mise en place de composants React affichant dynamiquement les formations grâce aux hooks useState et useEffect. Intégration de Bootstrap afin de styliser les pages et assurer une meilleure ergonomie utilisateur."
            },
            {
              type: "image",
              content: "/images/preuves/partie dynamique web.png",
              alt: "Composants React avec hooks pour l'affichage des formations"
            }
          ],
          color: "from-indigo-500 to-blue-700"
        }
      ]
    },
    {
      category: "Travailler en mode projet",
      icon: <Smartphone className="text-purple-400" size={20} />,
      skills: [
        {
          name: "Collaborer à un projet en équipe",
          levels: {
            "Non acquise": false,
            "Non maîtrise": false,
            "Maîtrise partielle": false,
            "Bonne maîtrise": true,
            "Excellente maîtrise": false
          },
          proofs: [
            {
              type: "title",
              content: "Gestion de planning"
            },
            {
              type: "paragraph",
              content: "Dans le cadre du projet en groupe, j’ai participé activement au suivi de l’avancement à l’aide d’un diagramme de Gantt. Ce support m’a permis de visualiser les différentes étapes, d’identifier les dépendances entre les tâches et d’assurer une bonne répartition des ressources. J’ai également contribué à ajuster les délais lorsque des imprévus survenaient, afin de respecter la méthode agile mise en place dans l’équipe. Cette expérience m’a permis de développer ma capacité à planifier, prioriser et coordonner le travail collectif.",
            },
            {
              type: "image",
              content: "/images/preuves/gantt_resappli.png",
              alt: "planning GAntt"
            },
            {
              type: "title",
              content: "Communication d'équipe via teams"
            },
            {
              type: "paragraph",
              content: "Pour assurer une collaboration fluide, nous avons utilisé Microsoft Teams comme outil principal de communication et de partage. J’ai participé aux réunions régulières où nous faisions le point sur l’avancement des tâches et redéfinissions les priorités en fonction des retours. J’ai également utilisé l’espace partagé pour déposer des documents, consulter les fichiers du projet et suivre les décisions prises collectivement. Cette organisation a renforcé la transparence au sein de l’équipe et a facilité l’application des principes de la méthode agile.",
            },
            {
              type: "image",
              content: "/images/preuves/travail_groupe_teams.png",
              alt: "registre fichiers teams"
            }
          ],
          color: "from-indigo-500 to-blue-700"
        }
      ]
    },
    {
      category: "Mettre à disposition des utilisateurs un service informatique",
      icon: <Database className="text-yellow-400" size={20} />,
      skills: [
        
      ]
    },
    {
      category: "Organiser son développement professionnel",
      icon: <Code className="text-indigo-400" size={20} />,
      skills: [
        {
          name: "Mettre en place son environnement d'apprentissage personnel",
          levels: {
            "Non acquise": false,
            "Non maîtrise": false,
            "Maîtrise partielle": false,
            "Bonne maîtrise": true,
            "Excellente maîtrise": false
          },
          proofs: [
            {
              type: "title",
              content: "Apprentissage autodidacte de nouvelles technologies"
            },
            {
              type: "paragraph",
              content: "Formation autonome à Symfony, Laravel, React et Docker via la documentation officielle et des tutoriels (Grafikart, OpenClassrooms). Mise en pratique sur un mini-projet Symfony avant de contribuer au projet Laravel/React de l'entreprise."
            },
            {
              type: "image",
              content: "/images/preuves/apprentissage symfony-2.png",
              alt: "Environnement d'apprentissage avec documentation Symfony et Laravel"
            },
            {
              type: "title",
              content: "Environnement de travail"
            },
            {
              type: "paragraph",
              content: "Durant mon stage et mes entraînements, j’ai mis en place un environnement de travail complet et structuré pour répondre aux besoins du projet Sty-Institute. Pour la phase d’entraînement, j’ai utilisé PhpStorm afin de me familiariser avec Symfony et le développement backend. Dans le cadre du projet, j’ai travaillé principalement avec VS Code pour le développement en Laravel et React, associé à Docker et Docker Compose pour conteneuriser l’application et disposer d’un environnement identique à celui de l’entreprise. J’ai également utilisé GitLab pour le versionnement, ClickUp pour le suivi agile des tickets, et Slack pour la communication avec l’équipe. Cette organisation m’a permis de développer de bonnes pratiques professionnelles, de gagner en autonomie et d’apprendre à gérer différents outils collaboratifs indispensables dans un projet informatique.",
            },
            {
              type: "image",
              content: "/images/preuves/environnement_projet.png",
              alt: "Bilan de compétences et axes de progression"
            }
          ],
          color: "from-indigo-500 to-blue-700"
        }
      ]
    }
  ];

  const levelColors = {
    "Non acquise": "bg-red-100 text-red-800 border-red-200",
    "Non maîtrise": "bg-orange-100 text-orange-800 border-orange-200", 
    "Maîtrise partielle": "bg-yellow-100 text-yellow-800 border-yellow-200",
    "Bonne maîtrise": "bg-green-100 text-green-800 border-green-200",
    "Excellente maîtrise": "bg-blue-100 text-blue-800 border-blue-200"
  };

  const openModal = (skill) => {
    setSelectedSkill(skill);
    setCurrentSlide(0);
    setIsPlaying(false);
  };

  const closeModal = () => {
    setSelectedSkill(null);
    setCurrentSlide(0);
    setIsPlaying(false);
  };

  const getActiveLevelName = (levels) => {
    return Object.keys(levels).find(level => levels[level]) || "Non évaluée";
  };

  // Navigation dans le diaporama
  const nextSlide = () => {
    if (selectedSkill) {
      setCurrentSlide((prev) => (prev + 1) % selectedSkill.proofs.length);
    }
  };

  const prevSlide = () => {
    if (selectedSkill) {
      setCurrentSlide((prev) => (prev - 1 + selectedSkill.proofs.length) % selectedSkill.proofs.length);
    }
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Diaporama automatique
  React.useEffect(() => {
    let interval;
    if (isPlaying && selectedSkill) {
      interval = setInterval(nextSlide, 3000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedSkill, currentSlide]);

  const SkillCell = ({ skill, isHeader = false }) => {
    if (isHeader) {
      return (
        <div className="p-4 bg-gray-800/50 border border-gray-600 text-center">
          <span className="text-gray-300 font-medium text-sm">{skill}</span>
        </div>
      );
    }

    const activeLevel = getActiveLevelName(skill.levels);
    const colorClass = levelColors[activeLevel];

    return (
      <div 
        className={`p-3 border border-gray-600 cursor-pointer transition-all duration-300 hover:scale-105 ${colorClass} hover:shadow-lg`}
        onClick={() => openModal(skill)}
      >
        <div className="flex items-center justify-center space-x-2">
          <CheckCircle size={16} />
          <span className="font-medium text-xs">{activeLevel}</span>
        </div>
        <div className="mt-1 flex justify-center">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              size={12} 
              className={`${i < Object.keys(skill.levels).indexOf(activeLevel) + 1 ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} 
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-bold text-white mb-4">Tableau de Compétences</h2>
        <p className="text-gray-300 text-lg">Cliquez sur une compétence pour voir les preuves</p>
      </div>

      {/* Section pour voir le tableau original */}
      <div className="mb-8 text-center">
        <button 
          onClick={() => setShowFileUpload(!showFileUpload)}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 mx-auto"
        >
          <FileText size={20} />
          {showFileUpload ? 'Masquer' : 'Voir le tableau original'}
        </button>
        
        {showFileUpload && (
          <div className="mt-4 p-6 bg-gray-800/50 rounded-lg border border-gray-600">
            <p className="text-gray-300 mb-4">Consultez le tableau de compétences officiel du BTS SIO :</p>
            <div className="flex flex-wrap justify-center gap-4">
              
              <a
                href="/tableau-competences.pdf"
                download="Tableau_Competences_BTS_SIO.pdf"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
              >
                <Download size={16} />
                Télécharger PDF
              </a>
              <a
                href="/tableau-competences.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
              >
                <Upload size={16} />
                Ouvrir dans un nouvel onglet
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Tableau interactif */}
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-4 text-left text-white font-bold border-b border-gray-600">
                  Compétences
                </th>
                {["Non acquise", "Non maîtrise", "Maîtrise partielle", "Bonne maîtrise", "Excellente maîtrise"].map(level => (
                  <th key={level} className="p-3 text-center text-white font-bold border-b border-gray-600 min-w-[120px]">
                    {level}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {competencies.map((category, categoryIndex) => (
                <React.Fragment key={categoryIndex}>
                  <tr className="bg-gray-800/30">
                    <td colSpan={6} className="p-4 border-b border-gray-600">
                      <div className="flex items-center space-x-3">
                        {category.icon}
                        <h3 className="text-lg font-bold text-white">{category.category}</h3>
                      </div>
                    </td>
                  </tr>
                  {category.skills.map((skill, skillIndex) => (
                    <tr key={skillIndex} className="hover:bg-gray-800/20 transition-colors duration-200">
                      <td className="p-4 border-b border-gray-600">
                        <div className="text-gray-300 font-medium text-sm leading-relaxed">
                          {skill.name}
                        </div>
                      </td>
                      {["Non acquise", "Non maîtrise", "Maîtrise partielle", "Bonne maîtrise", "Excellente maîtrise"].map(level => (
                        <td key={level} className="border-b border-gray-600 p-2">
                          {skill.levels[level] ? (
                            <SkillCell skill={skill} />
                          ) : (
                            <div className="p-3 border border-gray-600 bg-gray-800/20">
                              <div className="flex justify-center">
                                <div className="w-4 h-4 rounded-full bg-gray-600"></div>
                              </div>
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal des preuves - Version diaporama */}
      {selectedSkill && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-600 w-[80vw] max-w-6xl h-[80vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-start p-6 border-b border-gray-600">
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-white mb-2">{selectedSkill.name}</h3>
                <div className="flex items-center space-x-4">
                  <span className="text-gray-400">Niveau:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${levelColors[getActiveLevelName(selectedSkill.levels)]}`}>
                    {getActiveLevelName(selectedSkill.levels)}
                  </span>
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={20} 
                        className={`${i < Object.keys(selectedSkill.levels).indexOf(getActiveLevelName(selectedSkill.levels)) + 1 ? 'text-yellow-500 fill-current' : 'text-gray-600'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <button 
                onClick={closeModal}
                className="text-gray-400 hover:text-white transition-colors duration-200 p-2"
              >
                <X size={24} />
              </button>
            </div>

            {/* Contenu principal - Diaporama */}
            <div className="flex-1 flex">
              {/* Zone de contenu */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className={`h-1 w-full rounded-full bg-gradient-to-r ${selectedSkill.color} mb-6`}></div>
                
                <div className="mb-4 text-center">
                  <span className="text-gray-400 text-sm">
                    Preuve {currentSlide + 1} sur {selectedSkill.proofs.length}
                  </span>
                </div>

                {/* Contenu de la slide actuelle */}
                <div className="min-h-[400px] flex flex-col justify-center">
                  {selectedSkill.proofs[currentSlide] && (
                    <div className="text-center">
                      {selectedSkill.proofs[currentSlide].type === 'title' && (
                        <h4 className="text-3xl font-bold text-blue-400 mb-6">
                          {selectedSkill.proofs[currentSlide].content}
                        </h4>
                      )}
                      
                      {selectedSkill.proofs[currentSlide].type === 'paragraph' && (
                        <div className={`p-6 rounded-xl bg-gradient-to-r ${selectedSkill.color} bg-opacity-10 border border-gray-600 mx-auto max-w-2xl`}>
                          <div className="flex items-start space-x-4">
                            <CheckCircle className="text-green-400 mt-1 flex-shrink-0" size={24} />
                            <p className="text-gray-300 leading-relaxed text-lg">
                              {selectedSkill.proofs[currentSlide].content}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {selectedSkill.proofs[currentSlide].type === 'image' && (
                        <div className="my-6">
                          <img 
                            src={selectedSkill.proofs[currentSlide].content} 
                            alt={selectedSkill.proofs[currentSlide].alt}
                            className="w-full max-w-2xl mx-auto rounded-xl shadow-2xl border border-gray-600"
                            onError={(e) => {
                              e.target.src = `https://via.placeholder.com/600x400/374151/9CA3AF?text=${encodeURIComponent(selectedSkill.proofs[currentSlide].alt)}`;
                            }}
                          />
                          {selectedSkill.proofs[currentSlide].alt && (
                            <p className="text-center text-gray-400 mt-3 italic">
                              {selectedSkill.proofs[currentSlide].alt}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Panneau de contrôle */}
              <div className="w-64 bg-gray-800/50 p-4 border-l border-gray-600">
                <h5 className="text-white font-semibold mb-4">Contrôles</h5>
                
                {/* Boutons de navigation */}
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={prevSlide}
                    className="flex-1 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors duration-200"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors duration-200"
                  >
                    {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                  </button>
                  <button
                    onClick={nextSlide}
                    className="flex-1 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors duration-200"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>

                {/* Indicateurs de slides */}
                <div className="space-y-2">
                  <h6 className="text-gray-400 text-sm font-medium">Navigation rapide</h6>
                  {selectedSkill.proofs.map((proof, index) => (
                    <button
                      key={index}
                      onClick={() => goToSlide(index)}
                      className={`w-full p-2 text-left rounded transition-all duration-200 ${
                        currentSlide === index 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <div className="text-xs">
                        {proof.type === 'title' ? '📋' : proof.type === 'image' ? '🖼️' : '📝'} 
                        {' '}
                        {proof.type === 'title' 
                          ? proof.content.substring(0, 20) + '...'
                          : `${proof.type === 'image' ? 'Image' : 'Texte'} ${index + 1}`
                        }
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer avec indicateurs */}
            <div className="p-4 border-t border-gray-600 flex justify-center">
              <div className="flex space-x-2">
                {selectedSkill.proofs.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-200 ${
                      currentSlide === index ? 'bg-blue-500' : 'bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsCompetencyTable;