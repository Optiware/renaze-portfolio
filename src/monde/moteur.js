import * as THREE from 'three';
import { aPlat, liberer, orienter } from './outils';
import { creerCiel } from './ciel';
import { creerPlanete, RAYON } from './planete';
import { creerRenard } from './renard';
import { creerSites } from './portails';
import { creerDimension, creerTunnel } from './dimension';

const MARCHE = 3.6;
const COURSE = 6.4;
const GRAVITE = 15;
const PORTEE = 3;
const RAYON_RENARD = 0.3;

const TOUCHES = {
  KeyW: [0, 1], ArrowUp: [0, 1],
  KeyS: [0, -1], ArrowDown: [0, -1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

export function creerMonde({
  conteneur, projets, lieux, mobile = false, mouvementReduit = false,
  onProche, onEntree, onSortie, onLieu, onPret,
}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  conteneur.appendChild(canvas);

  // ——— Scène ———
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#a04a72', 13, 34);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 80);
  const ciel = creerCiel();
  const planete = creerPlanete({ projets, lieux, mobile });
  const { sites, obstacles } = planete;
  const decorSites = creerSites({ sites, obstacles, matiere: planete.matiere, rayonPlanete: RAYON, mobile });
  const renard = creerRenard({ mobile });
  const dimension = creerDimension({ mobile });
  const tunnel = creerTunnel();
  scene.add(ciel.mesh, planete.groupe, decorSites.groupe, renard.groupe);

  const ambiance = new THREE.HemisphereLight('#cbb8ff', '#e08a72', 2.7);
  const soleil = new THREE.DirectionalLight('#ffa968', 3.3);
  soleil.castShadow = true;
  soleil.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(soleil.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  soleil.shadow.normalBias = 0.05;
  soleil.shadow.radius = 3;
  const contour = new THREE.DirectionalLight('#a58cff', 0.8);
  scene.add(ambiance, soleil, soleil.target, contour, contour.target);

  // ——— Le renard sur la sphère : « haut » est aussi sa position ———
  const haut = new THREE.Vector3(0, 1, 0);
  const avant = new THREE.Vector3(0, 0, 1);
  const regard = new THREE.Vector3(0, 0, 1);
  const versSoleil = new THREE.Vector3(1, 0, 0);
  const pied = new THREE.Vector3();
  let altitude = 0;
  let vitesseVerticale = 0;
  let vitesse = 0;
  let rotation = 0;
  let immobile = 0;
  let inclinaison = 0.42;
  let zoom = mobile ? 5.4 : 4.9;

  let mode = 'planete';
  let voyage = null;
  let enPause = false;
  let proche = null;
  let portailArme = true;
  let siteOuvert = null;

  const touches = new Set();
  const joystick = new THREE.Vector2();
  const souris = new THREE.Vector2();

  // Vecteurs réutilisés à chaque image
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const cible = new THREE.Vector3();
  const droite = new THREE.Vector3();
  const axe = new THREE.Vector3();
  const lumiere = new THREE.Vector3();

  const trouver = (id) => sites.find((s) => s.id === id);

  function poserAuSol() {
    pied.copy(haut).multiplyScalar(RAYON + planete.hauteur(haut) + altitude);
  }

  /** Place le renard devant un site, tourné vers lui ou lui tournant le dos. */
  function placerDevant(site, distance, deDos = false) {
    axe.crossVectors(site.dir, site.face).normalize();
    haut.copy(site.dir).applyAxisAngle(axe, distance / RAYON).normalize();
    regard.copy(site.dir).sub(haut);
    aPlat(regard, haut);
    avant.copy(regard).multiplyScalar(deDos ? -1 : 1);
    // Le soleil se couche derrière le site, un peu sur le côté.
    versSoleil.copy(regard).applyAxisAngle(haut, 0.5);
    altitude = vitesseVerticale = vitesse = immobile = 0;
    portailArme = true;
    poserAuSol();
  }

  // ——— Commandes ———
  const estUnChamp = (e) => e.target.closest?.('input, textarea, select, [role="dialog"]');

  function surTouche(e) {
    if (estUnChamp(e) || enPause || mode !== 'planete' || e.ctrlKey || e.metaKey || e.altKey) return;
    const surBouton = e.target.closest?.('button, a');
    if (TOUCHES[e.code] || e.code.startsWith('Shift')) {
      touches.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    } else if (e.code === 'Space' && !surBouton) {
      e.preventDefault();
      sauter();
    } else if ((e.code === 'KeyE' || (e.code === 'Enter' && !surBouton)) && !e.repeat) {
      agir();
    }
  }
  const surRelache = (e) => touches.delete(e.code);
  const toutRelacher = () => { touches.clear(); joystick.set(0, 0); };

  let glisse = null;
  function surAppui(e) {
    if (mode !== 'planete') return;
    glisse = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  }
  function surMouvement(e) {
    souris.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    if (glisse?.id !== e.pointerId) return;
    regard.applyAxisAngle(haut, -(e.clientX - glisse.x) * 0.006);
    inclinaison = THREE.MathUtils.clamp(inclinaison + (e.clientY - glisse.y) * 0.004, 0.08, 1.15);
    glisse.x = e.clientX;
    glisse.y = e.clientY;
  }
  function surFin(e) {
    if (glisse?.id === e.pointerId) glisse = null;
    canvas.style.cursor = 'grab';
  }
  function surMolette(e) {
    e.preventDefault();
    zoom = THREE.MathUtils.clamp(zoom + e.deltaY * 0.004, 2.8, 9);
  }

  const ecoutes = [
    [window, 'keydown', surTouche], [window, 'keyup', surRelache], [window, 'blur', toutRelacher],
    [window, 'pointermove', surMouvement], [canvas, 'pointerdown', surAppui],
    [canvas, 'pointerup', surFin], [canvas, 'pointercancel', surFin],
    [canvas, 'wheel', surMolette, { passive: false }],
  ];
  ecoutes.forEach(([objet, nom, f, options]) => objet.addEventListener(nom, f, options));

  // ——— Actions ———
  function sauter() {
    if (mode === 'planete' && !enPause && altitude === 0) {
      vitesseVerticale = 5.2;
      immobile = 0;
    }
  }
  function agir() {
    if (mode !== 'planete' || enPause || !proche) return;
    if (proche.type === 'portail') partirVers(proche);
    else onLieu?.(proche.id);
  }

  function lancerVoyage({ duree, couleur, milieu, fin, aspire = null }) {
    mode = 'voyage';
    toutRelacher();
    tunnel.uniforms.uCouleur.value.set(couleur);
    voyage = { t: 0, duree, milieu, fin, aspire, bascule: false, depart: pied.clone() };
  }

  function partirVers(site) {
    if (mode !== 'planete') return;
    siteOuvert = site;
    lancerVoyage({
      duree: mouvementReduit ? 0.6 : 1.5,
      couleur: site.couleur,
      aspire: site,
      milieu: () => {
        dimension.habiller(site.couleur);
        dimension.ilot.add(renard.groupe);
        renard.groupe.position.set(0, 0, 0);
        renard.groupe.rotation.set(0, 0.65, 0);
        renard.groupe.scale.setScalar(1);
        voyage.dansDimension = true;
      },
      fin: () => {
        mode = 'dimension';
        onEntree?.(site.id);
      },
    });
  }

  function sortir() {
    if (mode !== 'dimension') return;
    lancerVoyage({
      duree: mouvementReduit ? 0.5 : 1.1,
      couleur: siteOuvert.couleur,
      milieu: () => {
        scene.add(renard.groupe);
        renard.groupe.scale.setScalar(1);
        placerDevant(siteOuvert, 2.7, true);
        voyage.dansDimension = false;
      },
      fin: () => {
        mode = 'planete';
        onSortie?.();
      },
    });
    voyage.dansDimension = true;
  }

  function allerA(id) {
    const site = trouver(id);
    if (!site || mode !== 'planete') return;
    lancerVoyage({
      duree: 0.7,
      couleur: site.couleur,
      milieu: () => placerDevant(site, 2.8),
      fin: () => { mode = 'planete'; },
    });
  }

  function entrer(id) {
    const site = trouver(id);
    if (!site || mode !== 'planete') return;
    placerDevant(site, 3);
    partirVers(site);
  }

  // ——— Déplacement ———
  function deplacer(dt) {
    let x = joystick.x;
    let y = joystick.y;
    for (const t of touches) {
      if (!TOUCHES[t]) continue;
      x += TOUCHES[t][0];
      y += TOUCHES[t][1];
    }
    if (enPause) x = y = 0;
    const force = Math.min(1, Math.hypot(x, y));
    const court = touches.has('ShiftLeft') || touches.has('ShiftRight') || joystick.length() > 0.92;
    const voulue = force * (court ? COURSE : MARCHE);
    vitesse += (voulue - vitesse) * Math.min(1, dt * 8);
    if (vitesse < 0.02) vitesse = 0;
    immobile = force > 0 || altitude > 0 ? 0 : immobile + dt;

    let tourne = 0;
    if (force > 0.05) {
      droite.crossVectors(regard, haut);
      cible.copy(regard).multiplyScalar(y).addScaledVector(droite, x).normalize();
      // Angle signé entre la direction actuelle et la direction voulue
      const angle = Math.atan2(v1.crossVectors(avant, cible).dot(haut), avant.dot(cible));
      const pas = angle * Math.min(1, dt * 9);
      avant.applyAxisAngle(haut, pas);
      tourne = THREE.MathUtils.clamp(pas / Math.max(dt, 0.001) / 4, -1, 1);
      if (!glisse) regard.applyAxisAngle(haut, -x * 1.15 * dt * force);
    }
    rotation += (tourne - rotation) * Math.min(1, dt * 8);

    if (vitesse > 0) {
      v2.copy(haut);
      axe.crossVectors(haut, avant).normalize();
      haut.applyAxisAngle(axe, (vitesse * dt) / RAYON).normalize();
      for (const o of obstacles) {
        const angleMin = (o.rayon + RAYON_RENARD) / RAYON;
        const cos = haut.dot(o.dir);
        if (cos < Math.cos(angleMin)) continue;
        // On repousse le renard au bord : il glisse le long de l'obstacle.
        v1.copy(haut).addScaledVector(o.dir, -cos).normalize();
        haut.copy(o.dir).multiplyScalar(Math.cos(angleMin)).addScaledVector(v1, Math.sin(angleMin)).normalize();
      }
      // Les directions suivent la courbure de la planète.
      axe.crossVectors(v2, haut);
      const angle = Math.asin(Math.min(1, axe.length()));
      if (angle > 1e-7) {
        axe.normalize();
        for (const d of [avant, regard, versSoleil]) aPlat(d.applyAxisAngle(axe, angle), haut);
      }
    }

    if (altitude > 0 || vitesseVerticale > 0) {
      vitesseVerticale -= GRAVITE * dt;
      altitude = Math.max(0, altitude + vitesseVerticale * dt);
      if (altitude === 0) vitesseVerticale = 0;
    }
    poserAuSol();
  }

  function surveillerSites() {
    let plusProche = null;
    let min = PORTEE;
    for (const s of sites) {
      const distance = s.pos.distanceTo(pied);
      if (distance < min) [min, plusProche] = [distance, s];
    }
    if (plusProche !== proche) {
      proche = plusProche;
      onProche?.(proche && { type: proche.type, id: proche.id });
    }
    if (!proche || proche.type !== 'portail') return;
    v1.copy(pied).sub(proche.pos);
    const devant = Math.abs(v1.dot(proche.face));
    const decale = Math.abs(v1.dot(proche.cote));
    if (min > 1.2) portailArme = true;
    if (portailArme && devant < 0.4 && decale < 0.95) {
      portailArme = false;
      partirVers(proche);
    }
  }

  function suivreCamera() {
    const loin = Math.cos(inclinaison) * zoom;
    const monte = Math.sin(inclinaison) * zoom + 0.55;
    v1.copy(haut).multiplyScalar(RAYON + planete.hauteur(haut));
    camera.position.copy(v1).addScaledVector(regard, -loin).addScaledVector(haut, monte);
    // La caméra ne passe jamais sous le relief.
    v2.copy(camera.position).normalize();
    const sol = RAYON + planete.hauteur(v2) + 0.35;
    if (camera.position.length() < sol) camera.position.setLength(sol);
    camera.up.copy(haut);
    camera.lookAt(v1.addScaledVector(haut, 0.95 + altitude * 0.35).addScaledVector(regard, 0.9));
  }

  function eclairer() {
    lumiere.copy(versSoleil).addScaledVector(haut, 0.5).normalize();
    soleil.target.position.copy(pied);
    soleil.position.copy(pied).addScaledVector(lumiere, 20);
    contour.target.position.copy(pied);
    contour.position.copy(pied).addScaledVector(versSoleil, -10).addScaledVector(haut, 4);
    ambiance.position.copy(haut);
    ciel.uniforms.uHaut.value.copy(haut);
    ciel.uniforms.uSoleil.value.copy(versSoleil);
    renard.uniforms.uHaut.value.copy(haut);
    renard.uniforms.uSoleil.value.copy(lumiere);
    renard.uniforms.uVent.value.copy(avant).multiplyScalar(-vitesse * 0.16);
  }

  function avancerVoyage(dt) {
    voyage.t = Math.min(1, voyage.t + dt / voyage.duree);
    const { t, aspire } = voyage;
    if (t >= 0.5 && !voyage.bascule) {
      voyage.bascule = true;
      voyage.milieu();
    }
    tunnel.uniforms.uForce.value = Math.sin(Math.min(1, t) * Math.PI) ** 0.7;
    tunnel.uniforms.uCalme.value = mouvementReduit ? 1 : 0;

    if (aspire && t < 0.5) {
      const u = THREE.MathUtils.smootherstep(t * 2, 0, 1);
      renard.groupe.position.lerpVectors(voyage.depart, aspire.centre, u);
      if (!mouvementReduit) {
        renard.groupe.rotateY(dt * 14 * u);
        renard.groupe.scale.setScalar(1 - u * 0.92);
      }
    }
    camera.fov = 52 + (mouvementReduit || !aspire || t > 0.5 ? 0 : 38 * t);
    camera.updateProjectionMatrix();
    if (t === 1) {
      const { fin } = voyage;
      voyage = null;
      camera.fov = 52;
      camera.updateProjectionMatrix();
      fin();
    }
  }

  // ——— Boucle ———
  const horloge = { avant: performance.now(), t: 0 };
  let image = 0;

  function dessiner(maintenant) {
    image = requestAnimationFrame(dessiner);
    const dt = Math.min(0.05, Math.max(0, (maintenant - horloge.avant) / 1000));
    horloge.avant = maintenant;
    horloge.t += dt;
    const t = horloge.t;

    if (mode === 'planete') {
      deplacer(dt);
      surveillerSites();
    }
    // Le voyage a pu commencer pendant le déplacement.
    const aspire = mode === 'voyage' && voyage.aspire;
    if (mode === 'voyage') avancerVoyage(dt);
    const dansDimension = mode === 'dimension' || Boolean(voyage?.dansDimension);

    if (!dansDimension && !aspire) {
      renard.groupe.position.copy(pied);
      orienter(renard.groupe.quaternion, haut, avant);
    }
    renard.animer(dt, t, {
      vitesse: dansDimension ? 0 : vitesse,
      rotation: dansDimension ? 0 : rotation,
      enLair: !dansDimension && altitude > 0,
      assis: dansDimension || immobile > 6,
    });

    renderer.info.reset();
    renderer.clear();
    if (dansDimension) {
      dimension.animer(dt, t, mouvementReduit ? 0 : souris.x, mouvementReduit ? 0 : souris.y);
      renard.uniforms.uHaut.value.set(0, 1, 0);
      renard.uniforms.uSoleil.value.set(-0.45, 0.55, 0.7);
      renard.uniforms.uVent.value.set(Math.sin(t) * 0.1, 0, 0);
      renderer.render(dimension.scene, dimension.camera);
    } else {
      ciel.uniforms.uTemps.value = t;
      planete.animer(t);
      decorSites.animer(dt, t, pied);
      suivreCamera();
      eclairer();
      renderer.render(scene, camera);
    }
    if (voyage) {
      tunnel.uniforms.uTemps.value = t;
      renderer.render(tunnel.scene, tunnel.camera);
    }
  }

  function redimensionner() {
    const { clientWidth: l, clientHeight: h } = conteneur;
    if (!l || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    tunnel.uniforms.uFormat.value = l / h;
    dimension.cadrer(l / h);
  }
  const observateur = new ResizeObserver(redimensionner);
  observateur.observe(conteneur);

  function surVisibilite() {
    cancelAnimationFrame(image);
    if (document.hidden) return toutRelacher();
    horloge.avant = performance.now();
    image = requestAnimationFrame(dessiner);
  }
  document.addEventListener('visibilitychange', surVisibilite);

  placerDevant(sites[0], 4.6);
  redimensionner();
  image = requestAnimationFrame((m) => {
    dessiner(m);
    onPret?.();
  });

  return {
    definirJoystick: (x, y) => joystick.set(x, y),
    sauter,
    agir,
    allerA,
    entrer,
    sortir,
    pause(valeur) {
      enPause = valeur;
      toutRelacher();
    },
    etat: () => ({
      mode,
      position: pied.toArray(),
      vitesse,
      altitude,
      proche: proche?.id ?? null,
      appels: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    }),
    detruire() {
      cancelAnimationFrame(image);
      observateur.disconnect();
      document.removeEventListener('visibilitychange', surVisibilite);
      ecoutes.forEach(([objet, nom, f, options]) => objet.removeEventListener(nom, f, options));
      [scene, dimension.scene, tunnel.scene].forEach(liberer);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
