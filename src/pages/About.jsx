import React, { useState, useCallback } from "react";
import {
  MapPin,
  Mail,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  GraduationCap,
  Download,
  X,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  Award,
  Terminal,
  Code2,
  UserCircle,
  Eye,
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configuration de pdf.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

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
    console.error("Erreur de chargement PDF:", error);
    setLoading(false);
    setUseIframe(true);
  }, []);

  const goToPrevPage = () => setPageNumber((prev) => Math.max(1, prev - 1));
  const goToNextPage = () =>
    setPageNumber((prev) => Math.min(numPages, prev + 1));
  const zoomIn = () => setScale((prev) => Math.min(2.0, prev + 0.2));
  const zoomOut = () => setScale((prev) => Math.max(0.5, prev - 0.2));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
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
                className="text-white hover:text-blue-400 p-2 disabled:opacity-50"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={goToNextPage}
                disabled={pageNumber >= numPages}
                className="text-white hover:text-blue-400 p-2 disabled:opacity-50"
              >
                <ChevronRight size={20} />
              </button>
              <div className="h-6 w-px bg-gray-600 mx-2"></div>
            </>
          )}

          <button
            onClick={zoomOut}
            className="text-white hover:text-blue-400 p-2"
          >
            <ZoomOut size={20} />
          </button>
          <span className="text-white text-sm min-w-12 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            className="text-white hover:text-blue-400 p-2"
          >
            <ZoomIn size={20} />
          </button>

          <div className="h-6 w-px bg-gray-600 mx-2"></div>

          <a
            href={pdfUrl}
            download="CV_Alexis_RENAZE.pdf"
            className="text-blue-400 hover:text-blue-300 p-2"
          >
            <Download size={20} />
          </a>
          <button
            onClick={onClose}
            className="text-white hover:text-red-400 p-2"
          >
            <X size={20} />
          </button>
        </div>
      </div>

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
            <p className="text-center mb-4">Impossible de charger le PDF.</p>
            <button
              onClick={() => setUseIframe(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Essayer avec iframe
            </button>
          </div>
        )}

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

        {useIframe && (
          <div className="w-full h-full flex justify-center">
            <iframe
              src={pdfUrl}
              className="w-full max-w-4xl h-full border-0 bg-white shadow-lg"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top center",
                minHeight: "600px",
              }}
              title="CV Alexis RENAZE"
              onLoad={() => setLoading(false)}
              onError={() => setError("Impossible de charger le PDF")}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const AboutSection = () => {
  const [showPDF, setShowPDF] = useState(false);

  const cvData = {
    experiences: [
      {
        poste: "Stage 2e année - Développeur Full Stack",
        type: "Stage 2e année BTS SIO",
        entreprise: "",
        periode: "Février 2026 - Avril 2026",
        missions: [
          "Gestion de base données en mongoDB, requete graphQL avec Apollo Server.",
          "Conteneurisation et configuration de l'environnement avec Docker.",
          "Refomatage du code et optimisation des performances.",
          "Travail autonome sur un projet de récuparation de Logs en Typescript.",
        ],
        color: "blue",
      },
      {
        poste: "Stage 1ère année - Développeur Web & Mobile",
        type: "Stage 1ère année BTS SIO",
        entreprise: "Apps Panel, Lyon",
        periode: "Juin 2025 - Juillet 2025",
        missions: [
          "Intégration au sein d'une équipe projet de développement agile.",
          "Analyse technique et résolution de bugs applicatifs.",
          "Développement de fonctionnalités front et back avec Laravel Blade et React.",
        ],
        color: "purple",
      },
      {
        poste: "Assistant Chef de Chantier",
        type: "Alternance BTS TP",
        entreprise: "MAIA SONNIER, Lyon",
        periode: "2022 - 2024",
        missions: [
          "Supervision d'équipe et gestion de plannings.",
          "Analyse technique et création de méthodes de réalisation.",
          "Relations commerciales et demandes de devis.",
        ],
        color: "gray",
      },
    ],
    formation: [
      {
        titre: "BTS SIO - Option SLAM",
        etablissement: "Institution des Chartreux, Lyon",
        periode: "2024 - 2026",
        desc: "Solutions Logicielles et Applications Métiers. Architecture logicielle, développement web/mobile, cybersécurité, bases de données.",
      },
      {
        titre: "BTS Travaux Publics",
        etablissement: "Lycée La Martinière Monplaisir, Lyon",
        periode: "2022 - 2024",
        desc: "Gestion de projet technique, encadrement d'équipe, planification.",
      },
      {
        titre: "Baccalauréat STI2D",
        etablissement: "Lycée La Mâche, Lyon",
        periode: "2019 - 2022",
        desc: "Sciences et Technologies de l'Industrie et du Développement Durable.",
      },
    ],
    certifications: [
      { nom: "Pix", desc: "Compétences Numériques", icon: "⭐" },
      { nom: "SecNumacadémie", desc: "Cybersécurité (ANSSI)", icon: "🛡️" },
      { nom: "RGPD", desc: "Atelier CNIL", icon: "🔒" },
    ],
  };

  return (
    <section className="min-h-screen py-24 bg-[#111827]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4 tracking-tight">
            À propos de moi
          </h2>
          <div className="w-24 h-1.5 bg-blue-500 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-gray-800/40 backdrop-blur-md rounded-3xl p-8 border border-gray-700/50 hover:border-blue-500/30 transition-all duration-300 shadow-xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <UserCircle size={36} className="text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    Alexis Renaze
                  </h3>
                  <p className="text-blue-400 font-medium">
                    Développeur Full Stack
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-gray-300 mb-8">
                <div className="flex items-center gap-3">
                  <MapPin size={18} className="text-gray-400" />
                  <span>Lyon, France (Permis B)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-gray-400" />
                  <span>renazealexis@gmail.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <Terminal size={18} className="text-gray-400" />
                  <span>Passionné de code & innovation</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setShowPDF(true)}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] transform hover:-translate-y-0.5"
                >
                  <Eye size={20} />
                  Consulter mon CV
                </button>
                <a
                  href="/cv/CV ALEXIS RENAZE SIO.pdf"
                  download="CV_Alexis_RENAZE.pdf"
                  className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 border border-gray-600 hover:border-gray-500"
                >
                  <Download size={20} />
                  Télécharger (PDF)
                </a>
              </div>
            </div>

            <div className="bg-gray-800/40 backdrop-blur-md rounded-3xl p-8 border border-gray-700/50 hover:border-purple-500/30 transition-all duration-300 shadow-xl">
              <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
                <Award className="text-purple-400" size={24} />
                Certifications
              </h3>
              <div className="space-y-4">
                {cvData.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 bg-gray-900/50 p-4 rounded-xl border border-gray-700/50"
                  >
                    <span className="text-2xl">{cert.icon}</span>
                    <div>
                      <h4 className="text-white font-semibold text-sm">
                        {cert.nom}
                      </h4>
                      <p className="text-gray-400 text-xs">{cert.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="bg-gray-800/40 backdrop-blur-md rounded-3xl p-8 border border-gray-700/50 hover:border-blue-500/30 transition-all duration-300 shadow-xl">
              <h3 className="text-2xl font-bold text-white flex items-center gap-3 mb-6">
                <Code2 className="text-blue-400" size={28} />
                Mon Projet Professionnel
              </h3>
              <div className="space-y-4 text-gray-300 leading-relaxed text-lg">
                <p>
                  Actuellement en{" "}
                  <strong className="text-white">
                    BTS SIO (Services Informatiques aux Organisations)
                  </strong>
                  , je me spécialise en <strong>SLAM</strong> (Solutions
                  Logicielles et Applications Métier). Cette formation pointue
                  me permet de maîtriser l'ensemble du cycle de vie d'une
                  application : de sa conception à son déploiement, en passant
                  par le développement et la sécurisation des bases de données.
                </p>
                <p>
                  J'ai la chance d'étudier à l'
                  <strong className="text-blue-400">
                    Institution des Chartreux
                  </strong>{" "}
                  à Lyon, un établissement reconnu pour son excellence
                  académique. Ce cadre exigeant a forgé ma rigueur, et nous
                  pousse plus loin que le programme.
                </p>
              </div>
            </div>

            <div className="bg-gray-800/40 backdrop-blur-md rounded-3xl p-8 border border-gray-700/50 shadow-xl">
              <h3 className="text-2xl font-bold text-white flex items-center gap-3 mb-8">
                <Briefcase className="text-green-400" size={28} />
                Parcours Professionnel
              </h3>
              <div className="relative border-l-2 border-gray-700 ml-4 space-y-10 pb-4">
                {cvData.experiences.map((exp, idx) => (
                  <div key={idx} className="relative pl-8">
                    <div
                      className={`absolute -left-[11px] top-1 h-5 w-5 rounded-full border-4 border-gray-900 ${exp.color === "blue" ? "bg-blue-500" : exp.color === "purple" ? "bg-purple-500" : "bg-gray-500"}`}
                    ></div>

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2">
                      <h4 className="text-xl font-bold text-white">
                        {exp.poste}
                      </h4>
                      <span className="text-sm font-medium text-gray-400 bg-gray-900/80 px-3 py-1 rounded-full w-fit mt-2 md:mt-0">
                        {exp.periode}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold mb-3 ${exp.color === "blue" ? "text-blue-400" : exp.color === "purple" ? "text-purple-400" : "text-gray-400"}`}
                    >
                      {exp.entreprise}{" "}
                      <span className="text-gray-500 font-normal">
                        | {exp.type}
                      </span>
                    </p>
                    <ul className="space-y-2">
                      {exp.missions.map((mission, midx) => (
                        <li
                          key={midx}
                          className="text-gray-300 text-sm flex items-start"
                        >
                          <span className="text-gray-500 mr-2 mt-0.5">▹</span>
                          {mission}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-800/40 backdrop-blur-md rounded-3xl p-8 border border-gray-700/50 shadow-xl">
              <h3 className="text-2xl font-bold text-white flex items-center gap-3 mb-8">
                <GraduationCap className="text-orange-400" size={28} />
                Cursus Académique
              </h3>
              <div className="relative border-l-2 border-gray-700 ml-4 space-y-8 pb-2">
                {cvData.formation.map((form, idx) => (
                  <div key={idx} className="relative pl-8">
                    <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-gray-900 bg-gray-400"></div>

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-1">
                      <h4 className="text-lg font-bold text-white">
                        {form.titre}
                      </h4>
                      <span className="text-xs font-medium text-gray-500 mt-1 md:mt-0">
                        {form.periode}
                      </span>
                    </div>
                    <p className="text-blue-400 text-sm font-medium mb-2">
                      {form.etablissement}
                    </p>
                    <p className="text-gray-400 text-sm">{form.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PDFViewer
        pdfUrl="/cv/CV ALEXIS RENAZE SIO.pdf"
        isOpen={showPDF}
        onClose={() => setShowPDF(false)}
      />
    </section>
  );
};

export default AboutSection;
