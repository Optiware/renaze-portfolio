import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Github, Maximize2, Minimize2, X } from 'lucide-react';

/** Fenêtre flottante avec le projet ouvert : la vraie page, ou une galerie de captures. */
const FenetreProjet = ({ projet, onFermer }) => {
  const [image, setImage] = useState(0);
  const [grande, setGrande] = useState(false);
  const boutonFermer = useRef(null);
  const fermer = useRef(onFermer);
  fermer.current = onFermer;

  const nombre = projet.captures?.length ?? 0;
  const changer = (pas) => setImage((i) => (i + pas + nombre) % nombre);

  useEffect(() => {
    boutonFermer.current?.focus();
    const surTouche = (e) => {
      if (e.key === 'Escape') fermer.current();
      if (nombre && e.key === 'ArrowLeft') setImage((i) => (i - 1 + nombre) % nombre);
      if (nombre && e.key === 'ArrowRight') setImage((i) => (i + 1) % nombre);
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [nombre]);

  // Échap doit aussi marcher quand on a cliqué dans la page du projet.
  const surChargement = (e) => {
    e.target.contentWindow?.addEventListener('keydown', (t) => t.key === 'Escape' && fermer.current());
  };

  return (
    <div className="fenetre-fond">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={projet.titre}
        className={`fenetre ${grande ? 'fenetre-grande' : ''}`}
        style={{ '--projet': projet.couleur }}
      >
        <header className="fenetre-barre">
          <span className="fenetre-pastille" />
          <h2>{projet.titre}</h2>
          <button
            type="button"
            className="fenetre-agrandir"
            onClick={() => setGrande(!grande)}
            aria-label={grande ? 'Réduire la fenêtre' : 'Agrandir la fenêtre'}
          >
            {grande ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
          <button ref={boutonFermer} type="button" onClick={onFermer} aria-label="Fermer et revenir">
            <X size={19} />
          </button>
        </header>

        <div className="fenetre-corps">
          <div className="fenetre-ecran">
            {projet.demo ? (
              <iframe src={projet.demo} title={`${projet.titre}, application ouverte`} onLoad={surChargement} />
            ) : (
              <figure>
                <img key={image} src={projet.captures[image].url} alt={`${projet.titre} : ${projet.captures[image].legende}`} />
                <button type="button" className="galerie-fleche gauche" onClick={() => changer(-1)} aria-label="Image précédente">
                  <ChevronLeft size={22} />
                </button>
                <button type="button" className="galerie-fleche droite" onClick={() => changer(1)} aria-label="Image suivante">
                  <ChevronRight size={22} />
                </button>
                <figcaption>
                  {projet.captures[image].legende}
                  <span>{image + 1} / {nombre}</span>
                </figcaption>
              </figure>
            )}
          </div>

          <aside className="fenetre-infos">
            <p className="fenetre-accroche">{projet.accroche}</p>
            <ul>
              {projet.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <div className="fenetre-tech">
              {projet.tech.map((t) => <span key={t}>{t}</span>)}
            </div>
            {projet.github && (
              <a href={projet.github} target="_blank" rel="noopener noreferrer">
                <Github size={18} /> Code source
              </a>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default FenetreProjet;
