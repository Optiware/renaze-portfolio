import React from 'react';
import { Code, Database, Smartphone, Globe } from 'lucide-react';
import { skills } from '../data/portfolioData';
import SkillsCompetencyTable from '../components/SkillsCompetencyTable'; // Ajout

const SkillsSection = () => {
  const getIcon = (iconName) => {
    const icons = {
      Code: <Code size={32} />,
      Database: <Database size={32} />,
      Smartphone: <Smartphone size={32} />,
      Globe: <Globe size={32} />
    };
    return icons[iconName];
  };
  
  return (
    <section className="min-h-screen flex flex-col items-center py-20">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-5xl font-bold text-white text-center mb-16">Compétences</h2>
        
        {/* Section CV existante */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {skills.map((skill, index) => (
            <div
              key={index}
              className="p-8 bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 hover:border-blue-400 transition-all duration-300 transform hover:scale-105"
            >
              <div className="text-blue-400 mb-6 flex justify-center">
                {getIcon(skill.icon)}
              </div>
              <h3 className="text-xl font-bold text-white text-center mb-4">
                {skill.name}
              </h3>
              <div className="space-y-2">
                {skill.techs.map((tech, techIndex) => (
                  <div
                    key={techIndex}
                    className="text-gray-300 text-center py-1 px-3 bg-gray-700/50 rounded-full text-sm"
                  >
                    {tech}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nouveau tableau de compétences */}
      <SkillsCompetencyTable />
    </section>
  );
};

export default SkillsSection;