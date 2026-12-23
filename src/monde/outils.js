import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Hasard reproductible : la planète est la même à chaque visite. */
export function creerAlea(graine) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hasard3(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Bruit doux entre 0 et 1. */
export function bruit(x, y, z) {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const lisse = (v) => v * v * (3 - 2 * v);
  const [fx, fy, fz] = [lisse(x - ix), lisse(y - iy), lisse(z - iz)];
  const mix = THREE.MathUtils.lerp;
  const ligne = (dy, dz) =>
    mix(hasard3(ix, iy + dy, iz + dz), hasard3(ix + 1, iy + dy, iz + dz), fx);
  return mix(mix(ligne(0, 0), ligne(1, 0), fy), mix(ligne(0, 1), ligne(1, 1), fy), fz);
}

/** Direction au hasard, répartie également sur la sphère. */
export function directionAuHasard(alea) {
  const y = alea() * 2 - 1;
  const angle = alea() * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
}

/** Retire de v sa partie verticale : il reste un vecteur à plat sur le sol. */
export function aPlat(v, haut) {
  return v.addScaledVector(haut, -v.dot(haut)).normalize();
}

/** Un vecteur quelconque à plat sur le sol. */
export function tangente(haut) {
  const base = Math.abs(haut.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  return aPlat(base, haut);
}

const cote = new THREE.Vector3();
const repere = new THREE.Matrix4();

/** Oriente un objet debout sur la planète : y = haut, z = face. */
export function orienter(quaternion, haut, face) {
  cote.crossVectors(haut, face).normalize();
  repere.makeBasis(cote, haut, face);
  return quaternion.setFromRotationMatrix(repere);
}

/** Prépare une forme colorée, prête à être fusionnée avec d'autres. */
export function piece(geometrie, couleur, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, e = 1 } = {}) {
  const g = geometrie.index ? geometrie.toNonIndexed() : geometrie;
  g.deleteAttribute('uv');
  const echelle = Array.isArray(e) ? new THREE.Vector3(...e) : new THREE.Vector3(e, e, e);
  g.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      echelle,
    ),
  );
  const c = new THREE.Color(couleur);
  const n = g.attributes.position.count;
  const couleurs = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(couleurs, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
  return g;
}

export const fusionner = (pieces) => mergeGeometries(pieces);

/** Panneau en bois avec un titre, toujours tourné vers la caméra. */
export function panneauBois(texte, couleur) {
  const toile = document.createElement('canvas');
  toile.width = 512;
  toile.height = 144;
  const c = toile.getContext('2d');
  c.fillStyle = '#4a2f27';
  c.beginPath();
  c.roundRect(6, 6, 500, 132, 26);
  c.fill();
  c.fillStyle = '#6d4636';
  c.beginPath();
  c.roundRect(14, 14, 484, 112, 20);
  c.fill();
  c.strokeStyle = 'rgba(40, 22, 18, 0.35)';
  c.lineWidth = 3;
  for (const y of [44, 74, 102]) {
    c.beginPath();
    c.moveTo(22, y);
    c.bezierCurveTo(160, y - 7, 330, y + 8, 490, y - 2);
    c.stroke();
  }
  c.fillStyle = couleur;
  c.beginPath();
  c.roundRect(40, 112, 432, 7, 4);
  c.fill();
  c.fillStyle = '#fff4e2';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let taille = 62;
  do {
    c.font = `800 ${taille}px "Inter Variable", sans-serif`;
    taille -= 2;
  } while (c.measureText(texte).width > 440);
  c.fillText(texte, 256, 66);

  const carte = new THREE.CanvasTexture(toile);
  carte.colorSpace = THREE.SRGBColorSpace;
  carte.anisotropy = 4;
  const panneau = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: carte, transparent: true, fog: false, toneMapped: false }),
  );
  panneau.scale.set(2.1, 0.59, 1);
  return panneau;
}

/** Petit rond flou pour les lucioles, la fumée et les halos. */
export function textureHalo() {
  const toile = document.createElement('canvas');
  toile.width = toile.height = 64;
  const c = toile.getContext('2d');
  const d = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,255,255,1)');
  d.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  d.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = d;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(toile);
}

/** Libère la mémoire de tout ce que contient une scène. */
export function liberer(scene) {
  scene.traverse((objet) => {
    objet.geometry?.dispose();
    for (const m of [objet.material].flat().filter(Boolean)) {
      m.map?.dispose();
      m.dispose();
    }
  });
}
