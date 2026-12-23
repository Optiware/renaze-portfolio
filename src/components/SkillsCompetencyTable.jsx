import React from "react";
import {
  Download,
  Check,
  Database,
  Wrench,
  Globe,
  Briefcase,
  Server,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { asset } from "../utils/asset";

const SkillsCompetencyTable = () => {
  // Structure mise à jour : les coches actives contiennent le chemin exact du PDF
  const e5Data = [
    {
      id: 1,
      category: "Gérer le patrimoine informatique",
      icon: <Database size={20} />,
      theme: "from-blue-900/40 to-blue-800/20 text-blue-400 border-blue-500/30",
      pdfUrl: asset("/E5 - Tableau de synthèse_rempli.pdf"), // Lien global vers le tableau
      activities: [
        {
          name: "Recenser et identifier les ressources numériques",
          f: false,
          s1: asset("/images/preuves/Preuve Stage 1 - preuve 1.pdf"),
          s2: false,
        },
        {
          name: "Exploiter des référentiels, normes et standards adoptés par le prestataire",
          f: false,
          s1: false,
          s2: asset("/images/preuves/Preuve Stage 2 - preuve 1.pdf"),
        },
        {
          name: "Mettre en place et vérifier les niveaux d'habilitation associés à un service",
          f: false,
          s1: false,
          s2: false,
        },
        {
          name: "Vérifier les conditions de la continuité d'un service informatique",
          f: false,
          s1: false,
          s2: false,
        },
        { name: "Gérer des sauvegardes", f: false, s1: false, s2: false },
        {
          name: "Vérifier le respect des règles d'utilisation des ressources",
          f: false,
          s1: false,
          s2: false,
        },
      ],
    },
    {
      id: 2,
      category:
        "Répondre aux incidents et aux demandes d'assistance et d'évolution",
      icon: <Wrench size={20} />,
      theme:
        "from-orange-900/40 to-orange-800/20 text-orange-400 border-orange-500/30",
      pdfUrl: asset("/E5 - Tableau de synthèse_rempli.pdf"),
      activities: [
        {
          name: "Collecter, suivre et orienter des demandes",
          f: false,
          s1: false,
          s2: false,
        },
        {
          name: "Traiter des demandes concernant les services réseau et système, applicatifs",
          f: false,
          s1: asset("/images/preuves/Preuve Stage 1 - preuve 2.pdf"),
          s2: false,
        },
        {
          name: "Traiter des demandes concernant les applications",
          f: false,
          s1: false,
          s2: asset("/images/preuves/Preuve Stage 2 - preuve 2.pdf"),
        },
      ],
    },
    {
      id: 3,
      category: "Développer la présence en ligne de l'organisation",
      icon: <Globe size={20} />,
      theme:
        "from-emerald-900/40 to-emerald-800/20 text-emerald-400 border-emerald-500/30",
      pdfUrl: asset("/E5 - Tableau de synthèse_rempli.pdf"),
      activities: [
        {
          name: "Participer à la valorisation de l'image de l'organisation sur les médias numériques",
          f: false,
          s1: false,
          s2: false,
        },
        {
          name: "Référencer les services en ligne de l'organisation et mesurer leur visibilité",
          f: false,
          s1: false,
          s2: false,
        },
        {
          name: "Participer à l'évolution d'un site Web exploitant les données de l'organisation",
          f: false,
          s1: asset("/images/preuves/Preuve Stage 1 - preuve 3.pdf"),
          s2: false,
        },
      ],
    },
    {
      id: 4,
      category: "Travailler en mode projet",
      icon: <Briefcase size={20} />,
      theme:
        "from-purple-900/40 to-purple-800/20 text-purple-400 border-purple-500/30",
      pdfUrl: asset("/E5 - Tableau de synthèse_rempli.pdf"),
      activities: [
        {
          name: "Analyser les objectifs et les modalités d'organisation d'un projet",
          f: false,
          s1: false,
          s2: asset("/images/preuves/Preuve Stage 2 - preuve 3.pdf"),
        },
        {
          name: "Planifier les activités",
          f: asset("/images/preuves/Formation - preuve 1.pdf"),
          s1: false,
          s2: false,
        },
        {
          name: "Évaluer les indicateurs de suivi d'un projet et analyser les écarts",
          f: false,
          s1: false,
          s2: false,
        },
      ],
    },
    {
      id: 5,
      category: "Mettre à disposition des utilisateurs un service informatique",
      icon: <Server size={20} />,
      theme: "from-rose-900/40 to-rose-800/20 text-rose-400 border-rose-500/30",
      pdfUrl: asset("/E5 - Tableau de synthèse_rempli.pdf"),
      activities: [
        {
          name: "Réaliser les tests d'intégration et d'acceptation d'un service",
          f: false,
          s1: false,
          s2: false,
        },
        {
          name: "Déployer un service",
          f: asset("/images/preuves/Formation - preuve 2.pdf"),
          s1: false,
          s2: false,
        },
        {
          name: "Accompagner les utilisateurs dans la mise en place d'un service",
          f: false,
          s1: false,
          s2: false,
        },
      ],
    },
    {
      id: 6,
      category: "Organiser son développement professionnel",
      icon: <BookOpen size={20} />,
      theme:
        "from-yellow-900/40 to-yellow-800/20 text-yellow-400 border-yellow-500/30",
      pdfUrl: asset("/E5 - Tableau de synthèse_rempli.pdf"),
      activities: [
        // J'ai assigné ici le PDF Stage 1 preuve 4 et Formation 3 pour que ça colle au nombre de fichiers que tu as.
        {
          name: "Mettre en place son environnement d'apprentissage personnel",
          f: false,
          s1: asset("/images/preuves/Preuve Stage 1 - preuve 4.pdf"),
          s2: false,
        },
        {
          name: "Mettre en œuvre des outils et stratégies de veille informationnelle",
          f: asset("/images/preuves/Formation - preuve 3.pdf"),
          s1: false,
          s2: false,
        },
        {
          name: "Gérer son identité professionnelle",
          f: false,
          s1: false,
          s2: false,
        },
        {
          name: "Développer son projet professionnel",
          f: false,
          s1: false,
          s2: false,
        },
      ],
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-16">
      {/* En-tête de la section */}
      <div className="mb-12 text-center max-w-3xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
          Tableau de Synthèse <span className="text-blue-400">E5</span>
        </h2>
        <p className="text-gray-300 text-lg mb-8 leading-relaxed">
          Cliquez sur les coches pour consulter les fiches de preuves PDF
          correspondantes.
        </p>

        <a
          href={asset("/E5 - Tableau de synthèse_rempli.pdf")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 px-8 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-full font-medium transition-all duration-300 border border-gray-600 hover:border-blue-400 shadow-lg"
        >
          <Download size={20} className="text-blue-400" />
          Télécharger le tableau E5 Complet
        </a>
      </div>

      <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-gray-700 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[950px]">
            <thead>
              <tr className="bg-gray-950 border-b border-gray-700">
                <th className="p-5 font-bold text-gray-300 w-[45%]">
                  Compétences & Activités
                </th>
                <th className="p-5 text-center font-bold text-gray-300 w-[15%] leading-tight">
                  <span className="block text-sm text-purple-400">
                    En cours de
                  </span>
                  Formation
                </th>
                <th className="p-5 text-center font-bold text-gray-300 w-[15%] leading-tight">
                  <span className="block text-sm text-blue-400">
                    Réalisation 1
                  </span>
                  Stage 1
                </th>
                <th className="p-5 text-center font-bold text-gray-300 w-[15%] leading-tight">
                  <span className="block text-sm text-green-400">
                    Réalisation 2
                  </span>
                  Stage 2
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-800">
              {e5Data.map((bloc) => (
                <React.Fragment key={bloc.id}>
                  {/* Ligne d'en-tête de catégorie */}
                  <tr className={`bg-gradient-to-r ${bloc.theme} border-l-4`}>
                    <td className="p-4 font-bold text-lg flex items-center gap-3">
                      {bloc.icon} {bloc.category}
                    </td>
                    <td className="p-4"></td>
                    <td className="p-4"></td>
                    <td className="p-4"></td>
                  </tr>

                  {/* Activités détaillées */}
                  {bloc.activities.map((act, i) => (
                    <tr
                      key={i}
                      className="hover:bg-gray-800/40 transition-colors group"
                    >
                      <td className="py-3 px-6 text-sm text-gray-300 pl-12 relative">
                        <div className="absolute left-6 top-1/2 w-3 h-px bg-gray-600"></div>
                        {act.name}
                      </td>

                      {/* Coche Formation */}
                      <td className="py-3 px-4 text-center align-middle border-l border-gray-800/50">
                        {act.f ? (
                          <a
                            href={act.f}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Voir la preuve (Formation)"
                            className="mx-auto w-7 h-7 rounded bg-purple-500/20 flex items-center justify-center border border-purple-500/30 hover:bg-purple-500 hover:border-purple-400 transition-all transform hover:scale-110"
                          >
                            <Check
                              size={18}
                              className="text-purple-400 group-hover:text-white transition-colors"
                              strokeWidth={3}
                            />
                          </a>
                        ) : (
                          <span className="text-gray-700 font-bold">.</span>
                        )}
                      </td>

                      {/* Coche Stage 1 */}
                      <td className="py-3 px-4 text-center align-middle border-l border-gray-800/50">
                        {act.s1 ? (
                          <a
                            href={act.s1}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Voir la preuve (Stage 1)"
                            className="mx-auto w-7 h-7 rounded bg-blue-500/20 flex items-center justify-center border border-blue-500/30 hover:bg-blue-500 hover:border-blue-400 transition-all transform hover:scale-110"
                          >
                            <Check
                              size={18}
                              className="text-blue-400 group-hover:text-white transition-colors"
                              strokeWidth={3}
                            />
                          </a>
                        ) : (
                          <span className="text-gray-700 font-bold">.</span>
                        )}
                      </td>

                      {/* Coche Stage 2 */}
                      <td className="py-3 px-4 text-center align-middle border-l border-gray-800/50">
                        {act.s2 ? (
                          <a
                            href={act.s2}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Voir la preuve (Stage 2)"
                            className="mx-auto w-7 h-7 rounded bg-green-500/20 flex items-center justify-center border border-green-500/30 hover:bg-green-500 hover:border-green-400 transition-all transform hover:scale-110"
                          >
                            <Check
                              size={18}
                              className="text-green-400 group-hover:text-white transition-colors"
                              strokeWidth={3}
                            />
                          </a>
                        ) : (
                          <span className="text-gray-700 font-bold">.</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SkillsCompetencyTable;
