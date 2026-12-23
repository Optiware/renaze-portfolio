import React, { useState, useCallback, useEffect } from "react";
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
  ShieldCheck,
  Cpu,
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { asset } from "../utils/asset";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Worker local bundlé par Vite (compatible pdfjs-dist v5, sans dépendance CDN)
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const PDFViewer = ({ pdfConfig, onClose }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useIframe, setUseIframe] = useState(false);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1000,
  );

  // Réinitialise l'état à chaque nouveau document ouvert
  useEffect(() => {
    if (pdfConfig.isOpen) {
      setNumPages(null);
      setPageNumber(1);
      setScale(1.0);
      setLoading(true);
      setError(null);
      setUseIframe(false);
    }
  }, [pdfConfig.isOpen, pdfConfig.url]);

  // Écouteur pour adapter dynamiquement la taille du PDF à l'écran
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const onDocumentLoadSuccess = useCallback(({ numPages }) => {
    setNumPages(numPages);
    setLoading(false);
    setError(null);
  }, []);

  const onDocumentLoadError = useCallback((err) => {
    console.error("Erreur de chargement PDF:", err);
    setLoading(false);
    setUseIframe(true);
  }, []);

  const goToPrevPage = () => setPageNumber((prev) => Math.max(1, prev - 1));
  const goToNextPage = () =>
    setPageNumber((prev) => (numPages ? Math.min(numPages, prev + 1) : prev));
  const zoomIn = () => setScale((prev) => Math.min(2.0, prev + 0.2));
  const zoomOut = () => setScale((prev) => Math.max(0.5, prev - 0.2));

  if (!pdfConfig.isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/95 z-[100] flex flex-col backdrop-blur-sm">
      <div className="flex justify-between items-center p-4 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <h3 className="text-white font-bold text-xl">{pdfConfig.title}</h3>
          {!useIframe && numPages && (
            <span className="text-gray-300 text-sm bg-gray-800 px-3 py-1 rounded-full">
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
                className="text-white hover:text-blue-400 p-2 disabled:opacity-50 transition-colors"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={goToNextPage}
                disabled={pageNumber >= numPages}
                className="text-white hover:text-blue-400 p-2 disabled:opacity-50 transition-colors"
              >
                <ChevronRight size={24} />
              </button>
              <div className="h-6 w-px bg-gray-600 mx-2"></div>
            </>
          )}

          <button
            onClick={zoomOut}
            className="text-white hover:text-blue-400 p-2 transition-colors"
          >
            <ZoomOut size={24} />
          </button>
          <span className="text-white text-sm min-w-16 text-center font-medium">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            className="text-white hover:text-blue-400 p-2 transition-colors"
          >
            <ZoomIn size={24} />
          </button>

          <div className="h-6 w-px bg-gray-600 mx-2"></div>

          <a
            href={pdfConfig.url}
            download={`${pdfConfig.title}.pdf`}
            className="text-blue-400 hover:text-blue-300 p-2 transition-colors flex items-center gap-2"
            title="Télécharger le fichier"
          >
            <Download size={24} />
          </a>
          <button
            onClick={onClose}
            className="text-white hover:text-red-500 bg-gray-800 hover:bg-gray-700 p-2 rounded-lg ml-2 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-gray-800 flex justify-center items-start p-6">
        {loading && !useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-lg">
              Chargement du document haute définition...
            </p>
          </div>
        )}

        {error && !useIframe && (
          <div className="flex flex-col items-center justify-center h-full text-red-500 bg-red-500/10 p-8 rounded-xl border border-red-500/20">
            <AlertCircle size={48} className="mb-4" />
            <p className="text-center mb-4 text-lg">
              Impossible de charger le PDF avec le moteur de rendu.
            </p>
            <button
              onClick={() => setUseIframe(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
            >
              Forcer l'affichage natif
            </button>
          </div>
        )}

        {!useIframe && (
          <div className="bg-white shadow-2xl rounded-lg overflow-hidden">
            <Document
              file={pdfConfig.url}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading=""
              error=""
            >
              {/* Le paramètre width calcule dynamiquement la taille pour occuper une grande partie de l'écran */}
              <Page
                pageNumber={pageNumber}
                scale={scale}
                width={Math.min(windowWidth * 0.85, 1200)}
                renderTextLayer={true}
                renderAnnotationLayer={true}
              />
            </Document>
          </div>
        )}

        {useIframe && (
          <div className="w-full h-full flex justify-center">
            <iframe
              src={`${pdfConfig.url}#view=FitH`}
              className="w-full max-w-5xl h-full border-0 bg-white shadow-2xl rounded-xl"
              title={pdfConfig.title}
              onLoad={() => setLoading(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const AboutSection = () => {
  const [pdfConfig, setPdfConfig] = useState({
    isOpen: false,
    url: "",
    title: "",
  });

  const openPDF = (url, title) => setPdfConfig({ isOpen: true, url, title });
  const closePDF = () => setPdfConfig({ isOpen: false, url: "", title: "" });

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
      {
        nom: "SecNumacadémie (ANSSI)",
        desc: "Validation des 4 modules de cybersécurité avec plus de 80% de réussite.",
        date: "Octobre 2024",
        icon: <ShieldCheck size={28} className="text-emerald-400" />,
        pdfUrl: asset("/images/certification/certif_1.pdf"),
      },
      {
        nom: "JavaScript Essentials 1",
        desc: "Certification Cisco Networking Academy & OpenEDG JavaScript Institute.",
        date: "Février 2025",
        icon: <Code2 size={28} className="text-yellow-400" />,
        pdfUrl: asset("/images/certification/certif_2.pdf"),
      },
      {
        nom: "Red Hat Linux Fundamentals",
        desc: "Getting Started with Linux Fundamentals - Validation RH104 (RHA).",
        date: "Avril 2025",
        icon: <Terminal size={28} className="text-red-500" />,
        pdfUrl: asset("/images/certification/certif_3.pdf"),
      },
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
                  onClick={() =>
                    openPDF(
                      asset("/cv/CV ALEXIS RENAZE SIO.pdf"),
                      "CV - Alexis RENAZE",
                    )
                  }
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] transform hover:-translate-y-0.5"
                >
                  <Eye size={20} />
                  Consulter mon CV
                </button>
                <a
                  href={asset("/cv/CV ALEXIS RENAZE SIO.pdf")}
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
                <Cpu className="text-purple-400" size={24} />
                Atouts & Savoir-être
              </h3>
              <div className="flex flex-wrap gap-3">
                <span className="px-4 py-2 bg-gray-900 text-gray-300 rounded-lg text-sm border border-gray-700 shadow-inner">
                  Rigoureux
                </span>
                <span className="px-4 py-2 bg-gray-900 text-gray-300 rounded-lg text-sm border border-gray-700 shadow-inner">
                  Curieux
                </span>
                <span className="px-4 py-2 bg-gray-900 text-gray-300 rounded-lg text-sm border border-gray-700 shadow-inner">
                  Travail en équipe
                </span>
                <span className="px-4 py-2 bg-gray-900 text-gray-300 rounded-lg text-sm border border-gray-700 shadow-inner">
                  Adaptabilité
                </span>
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

        {/* --- SECTION CERTIFICATIONS AVEC AFFICHAGE DIRECT ET BOUTON ZOOM --- */}
        <div className="mt-16 pt-16 border-t border-gray-800">
          <div className="mb-12 text-center">
            <h3 className="text-3xl font-bold text-white mb-4 flex items-center justify-center gap-3">
              <Award className="text-purple-400" size={32} /> Mes Certifications
            </h3>
            <p className="text-gray-400 text-lg">
              Validations officielles de mes compétences techniques et de
              sécurité.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cvData.certifications.map((cert, idx) => (
              <div
                key={idx}
                className="bg-gray-800/30 rounded-2xl p-6 border border-gray-700/50 hover:border-purple-500/40 transition-all duration-300 flex flex-col h-full group shadow-lg"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gray-900/80 p-3 rounded-xl border border-gray-700 group-hover:scale-110 transition-transform duration-300">
                    {cert.icon}
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg leading-tight mb-1">
                      {cert.nom}
                    </h4>
                    <span className="text-purple-400 text-xs font-medium bg-purple-500/10 px-2 py-1 rounded-md">
                      {cert.date}
                    </span>
                  </div>
                </div>

                <p className="text-gray-400 text-sm mb-6 flex-grow leading-relaxed">
                  {cert.desc}
                </p>

                {/* PDF Miniature cliquable */}
                <div className="relative w-full h-64 rounded-xl overflow-hidden border border-gray-700 bg-white mt-auto group-hover:border-purple-500/40 transition-colors shadow-inner">
                  <iframe
                    src={`${cert.pdfUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                    className="w-full h-full pointer-events-none"
                    title={cert.nom}
                  />

                  <div
                    className="absolute inset-0 z-10 cursor-pointer hover:bg-black/40 transition-all flex items-center justify-center bg-black/10"
                    onClick={() => openPDF(cert.pdfUrl, cert.nom)}
                    title="Agrandir le certificat"
                  >
                    <div className="opacity-0 group-hover:opacity-100 bg-blue-600 text-white p-4 rounded-full transform scale-75 group-hover:scale-100 transition-all shadow-[0_0_20px_rgba(37,99,235,0.6)] border border-blue-400 flex items-center gap-2">
                      <ZoomIn size={24} />{" "}
                      <span className="font-bold">Agrandir</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PDFViewer pdfConfig={pdfConfig} onClose={closePDF} />
    </section>
  );
};

export default AboutSection;
