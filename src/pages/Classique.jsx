import { useState, useEffect } from 'react';

// Components
import AnimatedBackground from '../components/ui/AnimatedBackground';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/layout/Footer';

// Pages
import HeroSection from './Hero';
import AboutSection from './About';
import SkillsSection from './Skills';
import ProjectsSection from './Projects';
import ContactSection from './Contact';

/** Le portfolio en page simple : sans 3D, pour lire vite ou sur une vieille machine. */
const Classique = ({ onPlanete }) => {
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
      
      <button type="button" onClick={onPlanete} className="fixed bottom-6 right-6 z-40 px-5 py-3 rounded-xl bg-orange-400 hover:bg-orange-300 text-gray-900 font-semibold shadow-lg">
        Explorer la planète
      </button>

      <Footer />
    </div>
  );
};

export default Classique;
