import * as THREE from 'three';
import { creerAlea, fusionner, orienter, panneauBois, piece, textureHalo } from './outils';

export const RAYON_PORTAIL = 1.2;
const CENTRE_Y = 1.32;

const SPIRALE = {
  vertexShader: /* glsl */ `
    varying vec2 vPoint;
    void main() {
      vPoint = position.xy / ${RAYON_PORTAIL.toFixed(2)};
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec2 vPoint;
    uniform vec3 uCouleur;
    uniform float uTemps, uForce;
    float hasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float bruit(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x),
                 mix(hasard(i + vec2(0, 1)), hasard(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      float r = length(vPoint);
      // On fait tourner le plan de plus en plus vite vers le centre.
      float a = 3.2 * (1.0 - r) + uTemps * 0.7;
      vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * vPoint;
      float n = bruit(q * 3.2 + uTemps * 0.15) * 0.65 + bruit(q * 8.0 - uTemps * 0.3) * 0.35;
      float filets = smoothstep(0.42, 0.75, n);
      float bord = smoothstep(0.62, 1.0, r);
      float coeur = exp(-r * r * 9.0);
      vec3 couleur = uCouleur * (0.42 + 1.0 * filets + 1.5 * bord) * (0.75 + 0.6 * uForce);
      couleur += vec3(1.0, 0.95, 0.9) * (coeur * (0.8 + 0.7 * uForce) + filets * 0.18);
      gl_FragColor = vec4(couleur, 0.94);
      #include <colorspace_fragment>
    }
  `,
};

/** Arche faite de pierres posées en cercle. */
function geometrieArche(graine) {
  const alea = creerAlea(graine);
  const gris = ['#a394ad', '#b3a3b8', '#94859f', '#bfb0c0'];
  const pierres = [];
  const n = 17;
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2;
    const e = 0.92 + alea() * 0.2;
    pierres.push(piece(new THREE.BoxGeometry(0.42, 0.5, 0.52), gris[Math.floor(alea() * 4)], {
      x: Math.cos(angle) * 1.4,
      y: CENTRE_Y + Math.sin(angle) * 1.4,
      rz: angle + (alea() - 0.5) * 0.12,
      ry: (alea() - 0.5) * 0.12,
      e: [e, 1, e],
    }));
  }
  pierres.push(
    piece(new THREE.CylinderGeometry(1.75, 1.9, 0.2, 14), '#574c69', { y: -0.02 }),
    piece(new THREE.CylinderGeometry(1.45, 1.55, 0.14, 14), '#6b5f7c', { y: 0.1 }),
  );
  return fusionner(pierres);
}

function geometrieMaison() {
  const boite = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const morceaux = [
    piece(boite(2.0, 0.2, 1.7), '#6b5f7c', { y: 0.06 }),
    piece(boite(1.75, 1.15, 1.4), '#f2d9bf', { y: 0.7 }),
    piece(new THREE.ConeGeometry(1.62, 1.15, 4), '#a8443f', { y: 1.83, ry: Math.PI / 4, e: [1, 1, 0.85] }),
    piece(boite(0.24, 0.75, 0.24), '#7a5148', { x: 0.55, y: 1.95, z: -0.2 }),
    piece(boite(0.44, 0.78, 0.08), '#6d4636', { y: 0.55, z: 0.71 }),
    piece(boite(0.7, 0.08, 0.35), '#8f7f98', { y: 0.19, z: 0.95 }),
  ];
  for (const x of [-0.85, 0.85]) for (const z of [-0.68, 0.68]) morceaux.push(piece(boite(0.12, 1.2, 0.12), '#6d4636', { x, y: 0.7, z }));
  const vitres = [-0.56, 0.56].map((x) => piece(boite(0.34, 0.36, 0.06), '#ffc873', { x, y: 0.78, z: 0.71 }));
  vitres.push(...[-0.89, 0.89].map((x) => piece(boite(0.06, 0.4, 0.5), '#ffc873', { x, y: 0.78 })));
  return { morceaux, vitres, rayon: 1.15, sommet: 2.95, fumee: new THREE.Vector3(0.55, 2.4, -0.2) };
}

function geometrieObservatoire() {
  const cylindre = (a, b, h, c = 14) => new THREE.CylinderGeometry(a, b, h, c);
  const morceaux = [
    piece(cylindre(1.25, 1.35, 0.2), '#6b5f7c', { y: 0.06 }),
    piece(cylindre(0.92, 1.05, 1.3), '#d9c6dc', { y: 0.78 }),
    piece(cylindre(1.04, 1.04, 0.14), '#8a5f8f', { y: 1.46 }),
    piece(new THREE.SphereGeometry(0.98, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), '#6a57a5', { y: 1.5 }),
    piece(new THREE.BoxGeometry(0.44, 0.75, 0.12), '#5a3d57', { y: 0.55, z: 0.98 }),
    piece(cylindre(0.17, 0.2, 1.15, 12), '#f0c27a', { y: 2.25, z: 0.72, rx: 0.85 }),
    piece(cylindre(0.22, 0.22, 0.16, 12), '#8a5a3c', { y: 2.6, z: 1.12, rx: 0.85 }),
  ];
  const vitres = [-1, 1].map((s) => piece(cylindre(0.15, 0.15, 0.1, 12), '#ffc873', { x: 0.72 * s, y: 0.95, z: 0.68, rx: Math.PI / 2, rz: -0.8 * s }));
  return { morceaux, vitres, rayon: 1.15, sommet: 3.75 };
}

function geometrieBoite() {
  const boite = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const morceaux = [
    piece(new THREE.CylinderGeometry(0.6, 0.7, 0.18, 10), '#6b5f7c', { y: 0.04 }),
    piece(boite(0.18, 1.0, 0.18), '#6d4636', { y: 0.55 }),
    piece(boite(0.72, 0.5, 1.0), '#d6453f', { y: 1.25 }),
    piece(new THREE.CylinderGeometry(0.36, 0.36, 1.0, 14, 1, false, 0, Math.PI), '#e25a4f', { y: 1.5, rx: Math.PI / 2, rz: Math.PI / 2 }),
    piece(boite(0.5, 0.06, 0.04), '#4a1f24', { y: 1.4, z: 0.51 }),
    piece(boite(0.34, 0.22, 0.03), '#fff0dc', { y: 1.46, z: 0.56, rx: -0.2 }),
    piece(boite(0.05, 0.5, 0.05), '#fff0dc', { x: 0.4, y: 1.75, z: -0.1 }),
    piece(boite(0.05, 0.2, 0.32), '#ffc83d', { x: 0.4, y: 1.92, z: 0.07 }),
  ];
  return { morceaux, vitres: [], rayon: 0.55, sommet: 2.55 };
}

const BATIMENTS = { apropos: geometrieMaison, competences: geometrieObservatoire, contact: geometrieBoite };

/** Pose les portails et les lieux sur la planète. */
export function creerSites({ sites, obstacles, matiere, rayonPlanete, mobile }) {
  const groupe = new THREE.Group();
  const halo = textureHalo();
  const lumineux = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const portails = [];
  let fumee = null;

  const obstacleA = (site, x, z, rayon) => obstacles.push({
    dir: site.dir.clone().multiplyScalar(rayonPlanete).addScaledVector(site.cote, x).addScaledVector(site.face, z).normalize(),
    rayon,
  });

  sites.forEach((site, numero) => {
    const objet = new THREE.Group();
    objet.position.copy(site.pos);
    orienter(objet.quaternion, site.dir, site.face);
    groupe.add(objet);

    const ajouter = (geometrie, m = matiere) => {
      const mesh = new THREE.Mesh(geometrie, m);
      mesh.castShadow = mesh.receiveShadow = m === matiere;
      objet.add(mesh);
      return mesh;
    };

    const panneau = panneauBois(site.titre, site.couleur);
    objet.add(panneau);

    if (site.type === 'lieu') {
      const b = BATIMENTS[site.id]();
      ajouter(fusionner(b.morceaux));
      if (b.vitres.length) ajouter(fusionner(b.vitres), lumineux);
      panneau.position.y = b.sommet;
      obstacleA(site, 0, 0, b.rayon);
      if (b.fumee) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(18), 3));
        const points = new THREE.Points(g, new THREE.PointsMaterial({
          map: halo, color: '#d9b3c9', size: 0.7, transparent: true, opacity: 0.4, depthWrite: false,
        }));
        points.frustumCulled = false;
        objet.add(points);
        fumee = { depart: b.fumee, position: g.attributes.position };
      }
      return;
    }

    ajouter(geometrieArche(numero + 3));
    // Runes à la couleur du projet
    ajouter(fusionner([0.6, 1.25, 1.9, 2.54].map((a) => piece(new THREE.BoxGeometry(0.09, 0.2, 0.56), site.couleur, {
      x: Math.cos(a) * 1.4, y: CENTRE_Y + Math.sin(a) * 1.4, rz: a,
    }))), lumineux);

    const uniforms = {
      uCouleur: { value: new THREE.Color(site.couleur) },
      uTemps: { value: numero * 7 },
      uForce: { value: 0 },
    };
    const disque = ajouter(
      new THREE.CircleGeometry(RAYON_PORTAIL, 48),
      new THREE.ShaderMaterial({ ...SPIRALE, uniforms, transparent: true, side: THREE.DoubleSide }),
    );
    disque.position.y = CENTRE_Y;
    panneau.position.y = 3.35;

    // Poussières aspirées vers le centre
    const nb = mobile ? 14 : 28;
    const alea = creerAlea(numero + 50);
    const grains = Array.from({ length: nb }, () => ({ angle: alea() * 6.28, depart: alea(), z: alea() * 1.6 - 0.8 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nb * 3), 3));
    const poussiere = new THREE.Points(geo, new THREE.PointsMaterial({
      map: halo, color: site.couleur, size: 0.16, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    poussiere.position.y = CENTRE_Y;
    poussiere.frustumCulled = false;
    objet.add(poussiere);

    for (const x of [-1.25, 1.25]) obstacleA(site, x, 0, 0.2);
    portails.push({ site, objet, uniforms, grains, place: geo.attributes.position, poussiere });
    site.centre = site.pos.clone().addScaledVector(site.dir, CENTRE_Y);
  });

  // Une seule lumière, qui passe au portail le plus proche.
  const lueur = new THREE.PointLight('#ffffff', 0, 6, 1.6);
  groupe.add(lueur);

  function animer(dt, t, position) {
    let proche = null;
    let min = Infinity;
    for (const p of portails) {
      const distance = p.site.pos.distanceTo(position);
      if (distance < min) [min, proche] = [distance, p];
      const force = THREE.MathUtils.clamp(1 - (distance - 1.5) / 4, 0, 1);
      p.uniforms.uForce.value += (force - p.uniforms.uForce.value) * Math.min(1, dt * 4);
      p.uniforms.uTemps.value += dt * (0.7 + force * 1.6);
      p.poussiere.visible = distance < 11;
      if (!p.poussiere.visible) continue;
      p.grains.forEach((g, i) => {
        const u = (g.depart + t * 0.22) % 1;
        const r = 1.7 * (1 - u) ** 0.8;
        const a = g.angle + u * 4;
        p.place.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, g.z * (1 - u));
      });
      p.place.needsUpdate = true;
    }
    if (proche) {
      lueur.color.set(proche.site.couleur);
      lueur.position.copy(proche.site.centre).addScaledVector(proche.site.face, 0.7);
      lueur.intensity = 14 * proche.uniforms.uForce.value;
    }
    if (fumee) {
      for (let i = 0; i < 6; i++) {
        const u = (i / 6 + t * 0.09) % 1;
        fumee.position.setXYZ(i, fumee.depart.x + Math.sin(u * 5 + i) * 0.15 * u, fumee.depart.y + u * 1.6, fumee.depart.z + u * 0.4);
      }
      fumee.position.needsUpdate = true;
    }
  }

  return { groupe, animer };
}
