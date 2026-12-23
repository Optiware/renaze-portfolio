import React from "react";
import { Github, Mail } from "lucide-react";
import { personalInfo } from "../../data/portfolioData";

const Footer = () => {
  return (
    <footer className="bg-gray-900/80 backdrop-blur-sm py-8 border-t border-gray-700">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-white font-bold text-xl mb-4 md:mb-0">
            <span className="text-blue-400">R</span>ENAZE
          </div>
          <div className="flex space-x-6">
            <a
              href="https://github.com/Optiware"
              aria-label="GitHub"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-blue-400 transition-colors duration-200"
            >
              <Github size={20} />
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              aria-label="Envoyer un email"
              className="text-gray-400 hover:text-blue-400 transition-colors duration-200"
            >
              <Mail size={20} />
            </a>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700 text-center">
          <p className="text-gray-400">
            © 2026 {personalInfo.name}. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
