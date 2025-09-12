// src/App.jsx (Version corrigée)
import React, { useState, useEffect } from 'react';

// Components
import AnimatedBackground from './components/ui/AnimatedBackground';
import Navbar from './components/ui/Navbar';
import Footer from './components/layout/Footer';

// Pages
import HeroSection from './pages/Hero';
import AboutSection from './pages/About';
import SkillsSection from './pages/Skills';
import ProjectsSection from './pages/Projects';
import ContactSection from './pages/Contact';

const App = () => {
  const [activeSection, setActiveSection] = useState('home');
  
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'skills', 'projects', 'contact'];
      const scrollPosition = window.scrollY + 200; // Offset pour la navbar
      
      sections.forEach(section => {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
          }
        }
      });
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return (
    <div className="bg-gray-900 text-white overflow-x-hidden">
      <AnimatedBackground />
      <Navbar activeSection={activeSection} setActiveSection={setActiveSection} />
      
      {/* Sections avec IDs correspondants */}
      <section id="home">
        <HeroSection />
      </section>
      
      <section id="about">
        <AboutSection />
      </section>
      
      <section id="skills">
        <SkillsSection />
      </section>
      
      <section id="projects">
        <ProjectsSection />
      </section>
      
      <section id="contact">
        <ContactSection />
      </section>
      
      <Footer />
    </div>
  );
};

export default App;