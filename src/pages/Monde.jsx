import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, FileText, Map as Carte, X } from 'lucide-react';
import FenetreProjet from '../components/FenetreProjet';
import Joystick from '../components/Joystick';
import { lieux, projets } from '../data/projets';
import { creerMonde } from '../monde/moteur';
import './monde.css';

// Les pages existantes s'ouvrent dans un panneau, chargées seulement si on y va.
const PAGES = {
  apropos: lazy(() => import('./About')),
  competences: lazy(() => import('./Skills')),
  contact: lazy(() => import('./Contact')),
};

const Monde = ({ onClassique }) => {
  const conteneur = useRef(null);
  const monde = useRef(null);
  const [pret, setPret] = useState(false);
  const [proche, setProche] = useState(null);
  const [ouvert, setOuvert] = useState(null); // projet affiché dans la dimension
  const [lieu, setLieu] = useState(null);
  const [menu, setMenu] = useState(false);
  const [tactile] = useState(() => window.matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    let annule = false;
    const demarrer = async () => {
      // Les panneaux en bois sont dessinés avec cette police.
      await document.fonts.load('800 40px "Inter Variable"').catch(() => {});
      if (annule) return;
      try {
        monde.current = creerMonde({
          conteneur: conteneur.current,
          projets,
          lieux,
          mobile: window.matchMedia('(pointer: coarse)').matches,
          mouvementReduit: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onProche: setProche,
          onEntree: setOuvert,
          onLieu: setLieu,
          onPret: () => setPret(true),
        });
        if (import.meta.env.MODE !== 'production') window.monde = monde.current;
      } catch (erreur) {
        console.error('La 3D ne démarre pas :', erreur);
        onClassique();
      }
    };
    demarrer();
    return () => {
      annule = true;
      monde.current?.detruire();
      monde.current = null;
    };
  }, [onClassique]);

  useEffect(() => {
    monde.current?.pause(Boolean(lieu || menu));
    if (!lieu && !menu) return;
    const surTouche = (e) => {
      if (e.key !== 'Escape') return;
      setLieu(null);
      setMenu(false);
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [lieu, menu]);

  const bouger = useCallback((x, y) => monde.current?.definirJoystick(x, y), []);

  const fermerProjet = () => {
    setOuvert(null);
    monde.current?.sortir();
  };

  const choisir = (action) => {
    setMenu(false);
    monde.current?.pause(false);
    action();
  };

  const projet = projets.find((p) => p.id === ouvert);
  const site = proche && [...projets, ...lieux].find((s) => s.id === proche.id);
  const Page = lieu && PAGES[lieu];

  return (
    <main className="monde">
      <div ref={conteneur} className="monde-scene" />
      <div className={`monde-voile ${pret ? 'parti' : ''}`} aria-hidden={pret}>
        <p>Le renard se réveille…</p>
      </div>

      {!projet && (
        <>
          <header className="monde-titre">
            <h1>Alexis Renaze</h1>
            <p>Développeur full stack à Lyon</p>
          </header>

          <nav className="monde-actions" aria-label="Navigation">
            <button type="button" onClick={() => setMenu(true)}>
              <Carte size={18} /> <span>Carte</span>
            </button>
            <button type="button" onClick={onClassique}>
              <FileText size={18} /> <span>Version classique</span>
            </button>
          </nav>

          {site && !lieu && !menu && (
            <button type="button" className="monde-action" onClick={() => monde.current?.agir()}>
              {!tactile && <kbd>E</kbd>}
              {proche.type === 'portail' ? `Entrer dans ${site.titre}` : site.action}
            </button>
          )}

          {tactile ? (
            <>
              <Joystick onBouger={bouger} />
              <button type="button" className="monde-saut" onClick={() => monde.current?.sauter()} aria-label="Sauter">
                <ArrowUp size={26} />
              </button>
            </>
          ) : (
            <p className="monde-aide">
              <span><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> marcher</span>
              <span><kbd>Maj</kbd> courir</span>
              <span><kbd>Espace</kbd> sauter</span>
              <span>Glisser pour regarder</span>
            </p>
          )}
        </>
      )}

      {menu && (
        <div className="panneau-fond" onClick={() => setMenu(false)}>
          <div role="dialog" aria-modal="true" aria-label="Carte de la planète" className="carte" onClick={(e) => e.stopPropagation()}>
            <header>
              <h2>Où va le renard ?</h2>
              <button type="button" autoFocus onClick={() => setMenu(false)} aria-label="Fermer la carte"><X size={20} /></button>
            </header>
            <h3>Portails</h3>
            <ul>
              {projets.map((p) => (
                <li key={p.id} style={{ '--projet': p.couleur }}>
                  <button type="button" onClick={() => choisir(() => monde.current?.allerA(p.id))}>
                    <strong>{p.titre}</strong>
                    <small>{p.accroche}</small>
                  </button>
                  <button type="button" className="carte-ouvrir" onClick={() => choisir(() => monde.current?.entrer(p.id))} aria-label={`Ouvrir ${p.titre}`}>
                    Ouvrir
                  </button>
                </li>
              ))}
            </ul>
            <h3>Lieux</h3>
            <div className="carte-lieux">
              {lieux.map((l) => (
                <button key={l.id} type="button" onClick={() => { setMenu(false); setLieu(l.id); }}>{l.titre}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {Page && (
        <div role="dialog" aria-modal="true" aria-label={lieux.find((l) => l.id === lieu).titre} className="lieu">
          <button type="button" className="lieu-retour" autoFocus onClick={() => setLieu(null)}>
            <X size={18} /> Revenir sur la planète
          </button>
          <Suspense fallback={<p className="lieu-attente">Chargement…</p>}>
            <Page />
          </Suspense>
        </div>
      )}

      {projet && <FenetreProjet projet={projet} onFermer={fermerProjet} />}
    </main>
  );
};

export default Monde;
