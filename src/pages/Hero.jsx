// src/pages/Hero.jsx (Version avec navigation corrigée)
import React, { useState, useEffect } from "react";
import { Mail, Download, Github, Linkedin, ChevronRight } from "lucide-react";
import { personalInfo } from "../data/portfolioData";

const HeroSection = () => {
  const [text, setText] = useState("");
  const fullText = personalInfo.role;

  useEffect(() => {
    let i = 0;
    const typing = setInterval(() => {
      if (i < fullText.length) {
        setText(fullText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typing);
      }
    }, 100);

    return () => clearInterval(typing);
  }, [fullText]);

  // Fonction pour naviguer vers la section projets
  const scrollToProjects = () => {
    const element = document.getElementById("projects");
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="text-center z-10 max-w-4xl mx-auto px-6">
        <div className="mb-8">
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-4 tracking-tight">
            {personalInfo.name}
          </h1>
          <div className="h-12 flex items-center justify-center">
            <span className="text-2xl md:text-3xl text-blue-400 font-light">
              {text}
              <span className="animate-pulse">|</span>
            </span>
          </div>
        </div>

        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
          Passionné par la création d'expériences digitales innovantes et
          performantes
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={scrollToProjects}
            className="px-8 py-4 border border-blue-400 text-blue-400 rounded-full font-medium hover:bg-blue-400 hover:text-white transition-all duration-200"
          >
            Voir mes projets
          </button>
        </div>

        <div className="flex justify-center space-x-6 mt-12">
          <a
            href="https://github.com/Optiware"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-gray-400 hover:text-blue-400 transition-colors duration-200"
          >
            <Github size={24} />
          </a>

          <a
            href={`mailto:${personalInfo.email}`}
            aria-label="Envoyer un email"
            className="text-gray-400 hover:text-blue-400 transition-colors duration-200"
          >
            <Mail size={24} />
          </a>
        </div>
      </div>

      <div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce cursor-pointer"
        onClick={() => {
          const element = document.getElementById("about");
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }}
      >
        <ChevronRight className="rotate-90 text-blue-400" size={32} />
      </div>
    </section>
  );
};

export default HeroSection;
