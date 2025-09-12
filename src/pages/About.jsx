import React, { useState, useCallback } from 'react';
import { MapPin, Mail, ChevronLeft, ChevronRight, User, Briefcase, GraduationCap, Download, X, ZoomIn, ZoomOut, AlertCircle } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configuration de pdf.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

// Composant Visualiseur PDF amélioré
const PDFViewer = ({ pdfUrl, isOpen, onClose }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useIframe, setUseIframe] = useState(false);
  
  const onDocumentLoadSuccess = useCallback(({ numPages }) => {
    setNumPages(numPages);
    setLoading(false);
    setError(null);
  }, []);

  const onDocumentLoadError = useCallback((error) => {
    console.error('Erreur de chargement PDF:', error);
    //setError('Impossible de charger le PDF avec react-pdf');
    setLoading(false);
    // Basculer vers iframe en cas d'erreur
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

  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
      {/* Header avec contrôles */}
      <div className="flex justify-between items-center p-4 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <h3 className="text-white font-bold text-lg">CV - Alexis RENAZE</h3>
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
          <span className="text-white text-sm min-w-12 text-center">
            {Math.round(scale * 100)}%
          </span>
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
            download="CV_Alexis_RENAZE.pdf"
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
            <p>Chargement du PDF...</p>
          </div>
        )}

        {error && !useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-red-600 bg-red-50 p-8 rounded-lg">
            <AlertCircle size={48} className="mb-4" />
            <p className="text-center mb-4">{error}</p>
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
              title="CV Alexis RENAZE"
              onLoad={() => setLoading(false)}
              onError={() => setError('Impossible de charger le PDF')}
            />
          </div>
        )}

        {error && useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-red-600">
            <AlertCircle size={48} className="mb-4" />
            <p className="text-center mb-4">Impossible de charger le PDF</p>
            <p className="text-sm text-gray-600 text-center">
              Vérifiez que le fichier PDF existe à l'emplacement : {pdfUrl}
            </p>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Ouvrir dans un nouvel onglet
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

const AboutSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showPDF, setShowPDF] = useState(false);
  
  const cvData = {
    formation: [
      {
        titre: "BTS SIO - en apprentissage",
        etablissement: "Institut Les Chartreux, Lyon",
        periode: "2024/2026",
        description: "Spécialisation développement web et mobile"
      },
      {
        titre: "BTS TP - en apprentissage", 
        etablissement: "Lycée La Martinière Monplaisir, Lyon 8e",
        periode: "2022/2024"
      },
      {
        titre: "Baccalauréat Technologique",
        etablissement: "Lycée La Mâche, Lyon 8e", 
        periode: "2019/2022"
      }
    ],
    experiences: [
      {
        poste: "Stage Développeur",
        entreprise: "Apps Panel, Lyon",
        periode: "2025",
        missions: [
          "Collaboration en équipe projet",
          "Analyse et résolution de problèmes techniques",
          "Optimisation des performances des applications",
          "Support technique et service après-vente",
          "Développement web et mobile"
        ]
      },
      {
        poste: "Assistant chef de chantier",
        entreprise: "MAIA SONNIER, Lyon",
        periode: "2022/2024",
        missions: [
          "Supervision d'équipe",
          "Gestion du matériel et planning", 
          "Analyse et création de méthode de réalisation",
          "Gestion administrative : Fiches de paies et pointages",
          "Demande de devis et relation commerciale"
        ]
      }
    ],
    competences: [
      "Gestion de Projet", "Médias Sociaux", "Communication Interne",
      "Analyse de Données", "Développement Web", "Développement Mobile"
    ],
    langues: ["Français (Langue Maternelle)", "Anglais (Courant)"],
    interets: ["Programmation", "Jeux vidéo", "Sport"]
  };
  
  return (
    <section className="min-h-screen flex items-center py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Partie gauche - Contenu principal */}
          <div className={`transition-all duration-700 ${isExpanded ? 'lg:col-span-2' : ''}`}>
            <h2 className="text-5xl font-bold text-white mb-8">À propos</h2>
            
            {!isExpanded ? (
              <>
                <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                  Étudiant en BTS SIO, je vise à devenir un développeur Full Stack 
                  et à contribuer de manière innovante aux défis de notre époque.
                </p>
                <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                  Passionné par la programmation et les nouvelles technologies,
                  je combine créativité et technicité dans mes projets.
                </p>
                
                <div className="flex items-center gap-2 text-blue-400 mb-2">
                  <MapPin size={20} />
                  <span className="text-lg">Lyon, France - 21 ans - Permis B</span>
                </div>
                <div className="flex items-center gap-2 text-blue-400 mb-8">
                  <Mail size={20} />
                  <span className="text-lg">renazealexis@gmail.com</span>
                </div>
                
                
              </>
            ) : (
              <div className="animate-fadeInUp">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                  
                  {/* Formation */}
                  <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-blue-400 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <GraduationCap className="text-blue-400" size={24} />
                      <h3 className="text-xl font-bold text-white">Formation</h3>
                    </div>
                    <div className="space-y-4">
                      {cvData.formation.map((form, idx) => (
                        <div key={idx} className="border-l-2 border-blue-400 pl-4 hover:border-blue-300 transition-colors duration-200">
                          <h4 className="text-blue-400 font-semibold">{form.titre}</h4>
                          <p className="text-gray-300 text-sm">{form.etablissement}</p>
                          <p className="text-gray-400 text-sm">{form.periode}</p>
                          {form.description && (
                            <p className="text-gray-500 text-xs mt-1">{form.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Expériences */}
                  <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-green-400 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <Briefcase className="text-green-400" size={24} />
                      <h3 className="text-xl font-bold text-white">Expériences</h3>
                    </div>
                    <div className="space-y-4">
                      {cvData.experiences.map((exp, idx) => (
                        <div key={idx} className="border-l-2 border-green-400 pl-4 hover:border-green-300 transition-colors duration-200">
                          <h4 className="text-green-400 font-semibold">{exp.poste}</h4>
                          <p className="text-gray-300 text-sm font-medium">{exp.entreprise}</p>
                          <p className="text-gray-400 text-sm">{exp.periode}</p>
                          <div className="mt-2">
                            {exp.missions.slice(0, 3).map((mission, midx) => (
                              <p key={midx} className="text-xs text-gray-400 flex items-start">
                                <span className="text-green-400 mr-2">•</span>
                                {mission}
                              </p>
                            ))}
                            {exp.missions.length > 3 && (
                              <p className="text-xs text-gray-500 mt-1">
                                +{exp.missions.length - 3} autres missions...
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Compétences & Langues */}
                  <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-purple-400 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <User className="text-purple-400" size={24} />
                      <h3 className="text-xl font-bold text-white">Compétences</h3>
                    </div>
                    
                    <div className="mb-6">
                      <h4 className="text-white font-semibold mb-3">Techniques</h4>
                      <div className="flex flex-wrap gap-2">
                        {cvData.competences.map((comp, idx) => (
                          <span key={idx} className="px-3 py-1 bg-purple-600/20 text-purple-400 rounded-full text-xs border border-purple-600/30 hover:bg-purple-600/30 transition-colors duration-200">
                            {comp}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <h4 className="text-white font-semibold mb-3">Langues</h4>
                      {cvData.langues.map((langue, idx) => (
                        <p key={idx} className="text-gray-300 text-sm flex items-center mb-1">
                          <span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>
                          {langue}
                        </p>
                      ))}
                    </div>
                    
                    <div>
                      <h4 className="text-white font-semibold mb-3">Centres d'intérêt</h4>
                      <div className="flex flex-wrap gap-2">
                        {cvData.interets.map((interet, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs">
                            {interet}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Boutons d'action */}
                <div className="flex flex-wrap justify-center gap-4 mt-8">
                  <button
                    onClick={() => setShowPDF(true)}
                    className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 shadow-lg"
                  >
                    📄 Voir le CV complet
                  </button>
                  <a
                    href="/cv/CV ALEXIS RENAZE SIO.pdf"
                    download="CV_Alexis_RENAZE.pdf"
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 shadow-lg"
                  >
                    <Download size={20} />
                    Télécharger PDF
                  </a>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 shadow-lg"
                  >
                    <ChevronLeft size={20} />
                    Retour
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Partie droite - Sphère animée (masquée quand étendu) */}
          {!isExpanded && (
            <div className="relative flex justify-center items-center">
              {/* Sphère cliquable */}
              <div 
                className="w-80 h-80 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full opacity-20 animate-pulse cursor-pointer hover:opacity-30 transition-all duration-300 transform hover:scale-105"
                onClick={() => setIsExpanded(true)} // Cette fonction ouvre l'expand
              >
                {/* Animations et texte à l'intérieur de la sphère */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full opacity-30 animate-ping"></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <ChevronRight className="text-white mb-2 mx-auto animate-bounce" size={48} />
                    <p className="text-white text-sm opacity-80">Cliquez pour en savoir plus</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Visualiseur PDF */}
      <PDFViewer 
        pdfUrl="/cv/CV ALEXIS RENAZE SIO.pdf"
        isOpen={showPDF}
        onClose={() => setShowPDF(false)}
      />
    </section>
  );
};

export default AboutSection;