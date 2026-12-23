import React, { useState, useEffect } from 'react';
import { navItems } from '../../data/portfolioData';

// Correspondance entre les libellés français et les IDs des sections
const SECTION_MAPPING = {
  'Accueil': 'home',
  'À propos': 'about',
  'Compétences': 'skills',
  'Projets': 'projects',
  'Contact': 'contact'
};

const Navbar = ({ activeSection, setActiveSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionName) => {
    const sectionId = SECTION_MAPPING[sectionName] || sectionName.toLowerCase();
    const element = document.getElementById(sectionId);

    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      setActiveSection(sectionId);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled || isMobileMenuOpen ? 'bg-gray-900/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <button
            type="button"
            className="text-2xl font-bold text-white cursor-pointer"
            onClick={() => scrollToSection('home')}
          >
            <span className="text-blue-400">R</span>ENAZE
          </button>

          <div className="hidden md:flex space-x-8">
            {navItems.map((item) => {
              const sectionId = SECTION_MAPPING[item] || item.toLowerCase();
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => scrollToSection(item)}
                  className={`text-sm font-medium transition-colors duration-200 hover:text-blue-400 ${
                    activeSection === sectionId ? 'text-blue-400' : 'text-gray-300'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* Bouton menu mobile */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={isMobileMenuOpen}
              className="text-white p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Liens du menu mobile */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-2 flex flex-col space-y-3 border-t border-gray-800 pt-4">
            {navItems.map((item) => {
              const sectionId = SECTION_MAPPING[item] || item.toLowerCase();
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => scrollToSection(item)}
                  className={`text-left text-base font-medium transition-colors duration-200 hover:text-blue-400 ${
                    activeSection === sectionId ? 'text-blue-400' : 'text-gray-300'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;