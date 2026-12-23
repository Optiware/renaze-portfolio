import * as THREE from 'three';
import {
  aPlat, bruit, creerAlea, directionAuHasard, fusionner, orienter, piece, tangente, textureHalo,
} from './outils';

export const RAYON = 10;

const dansIntervalle = THREE.MathUtils.smoothstep;

/** Répartit les portails et les lieux sur toute la planète (spirale de Fibonacci). */
function placerSites(projets, lieux) {
  const liste = projets.map((p) => ({ type: 'portail', id: p.id, titre: p.titre, couleur: p.couleur }));
  // Les lieux sont glissés entre les portails.
  lieux.forEach((l, i) => liste.splice(2 + i * 4, 0, { type: 'lieu', id: l.id, titre: l.titre, couleur: '#ffb35c' }));

  const angleOr = Math.PI * (3 - Math.sqrt(5));
  liste.forEach((site, i) => {
    const y = 1 - ((i + 0.5) * 2) / liste.length;
    const r = Math.sqrt(1 - y * y);
    site.dir = new THREE.Vector3(Math.cos(i * angleOr) * r, y, Math.sin(i * angleOr) * r);
  });

  // Un chemin relie chaque site à ses deux plus proches voisins.
  const chemins = new Map();
  liste.forEach((site, i) => {
    const voisins = liste
      .map((autre, j) => ({ j, angle: site.dir.angleTo(autre.dir) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.angle - b.angle);
    site.face = aPlat(liste[voisins[0].j].dir.clone(), site.dir);
    site.cote = new THREE.Vector3().crossVectors(site.dir, site.face);
    for (const { j } of voisins.slice(0, 2)) {
      const [a, b] = [Math.min(i, j), Math.max(i, j)];
      if (chemins.has(`${a}-${b}`)) continue;
      const normale = new THREE.Vector3().crossVectors(liste[a].dir, liste[b].dir).normalize();
      chemins.set(`${a}-${b}`, {
        a: liste[a].dir,
        b: liste[b].dir,
        normale,
        bordA: new THREE.Vector3().crossVectors(normale, liste[a].dir),
        bordB: new THREE.Vector3().crossVectors(liste[b].dir, normale),
      });
    }
  });
  return { sites: liste, chemins: [...chemins.values()] };
}

export function creerPlanete({ projets, lieux, mobile }) {
  const alea = creerAlea(2026);
  const groupe = new THREE.Group();
  const { sites, chemins } = placerSites(projets, lieux);
  const obstacles = [];

  const distanceSite = (d) => sites.reduce((min, s) => Math.min(min, s.dir.angleTo(d) * RAYON), Infinity);
  const distanceChemin = (d) => {
    let min = Infinity;
    for (const c of chemins) {
      if (d.dot(c.bordA) < 0 || d.dot(c.bordB) < 0) continue;
      min = Math.min(min, Math.abs(Math.asin(d.dot(c.normale))) * RAYON);
    }
    return min;
  };

  // L'étang va à l'endroit le plus éloigné de tout.
  let etang = new THREE.Vector3(0, 1, 0);
  let record = 0;
  for (let i = 0; i < 1500; i++) {
    const d = directionAuHasard(alea);
    const libre = Math.min(distanceSite(d), distanceChemin(d) + 1.5);
    if (libre > record) [record, etang] = [libre, d];
  }
  const RAYON_ETANG = 1.7;

  /** Relief du sol, plat autour des portails et creusé sous l'étang. */
  function hauteur(d) {
    const relief = (bruit(d.x * 2.4 + 5, d.y * 2.4, d.z * 2.4) - 0.5) * 1.1
      + (bruit(d.x * 6, d.y * 6 + 9, d.z * 6) - 0.5) * 0.25;
    const plat = dansIntervalle(distanceSite(d), 1.6, 3.6);
    const eau = dansIntervalle(etang.angleTo(d) * RAYON, RAYON_ETANG - 0.5, RAYON_ETANG + 1.3);
    return relief * plat * eau - (1 - eau) * 0.45;
  }

  // ——— Sol ———
  const geoSol = new THREE.IcosahedronGeometry(RAYON, mobile ? 30 : 44);
  const pos = geoSol.attributes.position;
  const couleurs = new Float32Array(pos.count * 3);
  const palette = ['#3f8468', '#66a562', '#dba657', '#e6bd8d', '#a57c64'].map((c) => new THREE.Color(c));
  const [herbeSombre, herbeClaire, dore, terre, vase] = palette;
  const d = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const teinte = new THREE.Color();
  for (let i = 0; i < pos.count; i += 3) {
    centre.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      d.fromBufferAttribute(pos, i + k).normalize();
      centre.add(d);
      const r = RAYON + hauteur(d);
      pos.setXYZ(i + k, d.x * r, d.y * r, d.z * r);
    }
    // Une seule couleur par facette : aspect « papier plié ».
    centre.normalize();
    teinte.lerpColors(herbeSombre, herbeClaire, bruit(centre.x * 4, centre.y * 4, centre.z * 4));
    teinte.lerp(dore, dansIntervalle(bruit(centre.x * 2 + 40, centre.y * 2, centre.z * 2), 0.55, 0.85) * 0.75);
    const bord = (bruit(centre.x * 14, centre.y * 14, centre.z * 14) - 0.5) * 0.5;
    const surTerre = Math.max(
      1 - dansIntervalle(distanceChemin(centre) + bord, 0.35, 0.6),
      1 - dansIntervalle(distanceSite(centre) + bord, 1.3, 1.7),
    );
    teinte.lerp(terre, surTerre * 0.85);
    teinte.lerp(vase, 1 - dansIntervalle(etang.angleTo(centre) * RAYON, RAYON_ETANG, RAYON_ETANG + 0.7));
    for (let k = 0; k < 3; k++) teinte.toArray(couleurs, (i + k) * 3);
  }
  geoSol.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
  geoSol.deleteAttribute('uv');
  geoSol.computeVertexNormals();
  const matiere = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const sol = new THREE.Mesh(geoSol, matiere);
  sol.receiveShadow = true;
  groupe.add(sol);

  // ——— Étang ———
  const eau = new THREE.Mesh(
    new THREE.SphereGeometry(RAYON - 0.16, 40, 12, 0, Math.PI * 2, 0, (RAYON_ETANG + 0.7) / RAYON),
    new THREE.MeshStandardMaterial({ color: '#7d5fa8', roughness: 0.12, metalness: 0.35, emissive: '#5a2a55', emissiveIntensity: 0.5 }),
  );
  eau.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), etang);
  groupe.add(eau);
  obstacles.push({ dir: etang, rayon: RAYON_ETANG });

  // ——— Décor ———
  const matrice = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const taille = new THREE.Vector3();

  function semer(nombre, geometrie, { matiereDecor = matiere, tailles, loinSite, loinChemin, teintes, enfoncer = 0.03, obstacle, ombre = true, valide }) {
    const mesh = new THREE.InstancedMesh(geometrie, matiereDecor, nombre);
    let poses = 0;
    for (let essai = 0; essai < nombre * 12 && poses < nombre; essai++) {
      const dir = directionAuHasard(alea);
      if (distanceSite(dir) < loinSite || distanceChemin(dir) < loinChemin) continue;
      if (etang.angleTo(dir) * RAYON < RAYON_ETANG + 0.45) continue;
      if (valide && !valide(dir)) continue;
      const e = tailles[0] + alea() * (tailles[1] - tailles[0]);
      if (obstacle && obstacles.some((o) => o.dir.angleTo(dir) * RAYON < o.rayon + obstacle * e + 0.4)) continue;
      const face = tangente(dir).applyAxisAngle(dir, alea() * Math.PI * 2);
      matrice.compose(
        position.copy(dir).multiplyScalar(RAYON + hauteur(dir) - enfoncer),
        orienter(quat, dir, face),
        taille.setScalar(e),
      );
      mesh.setMatrixAt(poses, matrice);
      if (teintes) mesh.setColorAt(poses, teinte.set(teintes[Math.floor(alea() * teintes.length)]));
      if (obstacle) obstacles.push({ dir, rayon: obstacle * e });
      poses++;
    }
    mesh.count = poses;
    mesh.castShadow = ombre;
    mesh.receiveShadow = ombre;
    mesh.frustumCulled = false;
    groupe.add(mesh);
    return mesh;
  }

  const boule = (r, detail = 1) => new THREE.IcosahedronGeometry(r, detail);
  const cone = (r, h, c = 7) => new THREE.ConeGeometry(r, h, c);
  const tronc = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 6);

  semer(46, fusionner([
    piece(tronc(0.09, 0.14, 0.6), '#5b3b35', { y: 0.3 }),
    piece(cone(0.72, 1.0), '#27594f', { y: 0.95 }),
    piece(cone(0.57, 0.9), '#2f6b57', { y: 1.45, ry: 0.5 }),
    piece(cone(0.38, 0.8), '#3d7f61', { y: 1.95, ry: 1 }),
  ]), { tailles: [0.75, 1.35], loinSite: 3, loinChemin: 1.8, obstacle: 0.3 });

  semer(38, fusionner([
    piece(tronc(0.08, 0.15, 0.95), '#5f4038', { y: 0.45 }),
    piece(boule(0.55), '#ffffff', { y: 1.35 }),
    piece(boule(0.4), '#f2dcdc', { x: 0.4, y: 1.12, z: 0.1 }),
    piece(boule(0.36), '#ffe9e2', { x: -0.36, y: 1.2, z: -0.14 }),
    piece(boule(0.33), '#ffffff', { x: 0.05, y: 1.72, z: -0.05 }),
  ]), {
    tailles: [0.75, 1.2], loinSite: 3, loinChemin: 1.8, obstacle: 0.3,
    teintes: ['#f59a86', '#ee8a96', '#f7b06a', '#e78aa0', '#f9c48a'],
  });

  semer(40, fusionner([
    piece(boule(0.34, 0), '#7a6a86', { y: 0.12, e: [1, 0.75, 0.85] }),
    piece(boule(0.2, 0), '#8f7f98', { x: 0.32, y: 0.06, z: 0.1 }),
  ]), { tailles: [0.5, 1.3], loinSite: 2.3, loinChemin: 0.9, obstacle: 0.38 });

  semer(46, fusionner([
    piece(tronc(0.035, 0.05, 0.16), '#f3e3d0', { y: 0.08 }),
    piece(new THREE.SphereGeometry(0.12, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), '#e2504f', { y: 0.14 }),
    piece(tronc(0.025, 0.03, 0.1), '#f3e3d0', { x: 0.14, y: 0.05, z: 0.05 }),
    piece(new THREE.SphereGeometry(0.075, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), '#f0785a', { x: 0.14, y: 0.09, z: 0.05 }),
  ]), { tailles: [0.8, 1.6], loinSite: 2, loinChemin: 0.6 });

  semer(mobile ? 160 : 320, fusionner([
    piece(tronc(0.008, 0.012, 0.2), '#4d8a55', { y: 0.1 }),
    ...[0, 1, 2, 3, 4].map((i) => piece(boule(0.035, 0), '#ffffff', {
      x: Math.cos(i * 1.257) * 0.045, y: 0.21, z: Math.sin(i * 1.257) * 0.045,
    })),
    piece(boule(0.025, 0), '#ffd166', { y: 0.225 }),
  ]), {
    tailles: [0.8, 1.5], loinSite: 1.8, loinChemin: 0.55, ombre: false,
    teintes: ['#ffd9ec', '#ffb3c7', '#fff1c9', '#cdb8ff', '#ff9f8a'],
  });

  // Touffes d'herbe qui bougent au vent.
  const brins = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    const [x, z] = [Math.cos(a) * 0.05, Math.sin(a) * 0.05];
    const [dx, dz] = [Math.cos(a + 1.5) * 0.018, Math.sin(a + 1.5) * 0.018];
    const h = 0.16 + (i % 3) * 0.05;
    const sommet = [x * 2.2, h, z * 2.2];
    brins.push(x - dx, 0, z - dz, x + dx, 0, z + dz, ...sommet, x + dx, 0, z + dz, x - dx, 0, z - dz, ...sommet);
  }
  const geoHerbe = new THREE.BufferGeometry();
  geoHerbe.setAttribute('position', new THREE.Float32BufferAttribute(brins, 3));
  geoHerbe.setAttribute('normal', new THREE.Float32BufferAttribute(brins.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const temps = { value: 0 };
  const matiereHerbe = new THREE.MeshLambertMaterial();
  matiereHerbe.onBeforeCompile = (shader) => {
    shader.uniforms.uTemps = temps;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'uniform float uTemps;\nvoid main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 pied = instanceMatrix[3].xyz;
        transformed.x += sin(uTemps * 1.7 + pied.x * 1.4 + pied.z * 1.1) * 0.35 * position.y;
        transformed.z += cos(uTemps * 1.3 + pied.y * 1.6) * 0.2 * position.y;`);
  };
  const herbe = semer(mobile ? 1800 : 5200, geoHerbe, {
    matiereDecor: matiereHerbe, tailles: [0.7, 1.5], loinSite: 1.7, loinChemin: 0.5, ombre: false,
    teintes: ['#3f8a5e', '#5a9a5c', '#7ba457', '#d0a052', '#4a8f6b'],
    valide: (dir) => bruit(dir.x * 5, dir.y * 5, dir.z * 5) > 0.36,
  });
  herbe.receiveShadow = true;

  // ——— Lanternes le long des chemins ———
  const posLumieres = [];
  const lanternes = [];
  for (const c of chemins) {
    const angle = c.a.angleTo(c.b);
    const pas = Math.max(1, Math.round((angle * RAYON) / 4.2));
    for (let i = 1; i < pas; i++) {
      const dir = c.a.clone().applyAxisAngle(c.normale, (angle * i) / pas);
      dir.addScaledVector(c.normale, (i % 2 ? 0.75 : -0.75) / RAYON).normalize();
      if (distanceSite(dir) > 2.2 && distanceChemin(dir) > 0.6) lanternes.push(dir);
    }
  }
  const geoLanterne = fusionner([
    piece(tronc(0.03, 0.05, 0.85), '#3d2c3f', { y: 0.42 }),
    piece(new THREE.BoxGeometry(0.3, 0.04, 0.04), '#3d2c3f', { x: 0.12, y: 0.84 }),
    piece(cone(0.12, 0.09, 4), '#3d2c3f', { x: 0.24, y: 0.79, ry: 0.78 }),
  ]);
  const poteaux = new THREE.InstancedMesh(geoLanterne, matiere, lanternes.length);
  const ampoules = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.11, 0.14, 0.11).translate(0.24, 0.68, 0),
    new THREE.MeshBasicMaterial({ color: '#ffd08a', toneMapped: false }),
    lanternes.length,
  );
  lanternes.forEach((dir, i) => {
    matrice.compose(
      position.copy(dir).multiplyScalar(RAYON + hauteur(dir) - 0.03),
      orienter(quat, dir, tangente(dir).applyAxisAngle(dir, alea() * 6)),
      taille.setScalar(1.15),
    );
    poteaux.setMatrixAt(i, matrice);
    ampoules.setMatrixAt(i, matrice);
    posLumieres.push(...new THREE.Vector3(0.24, 0.68, 0).applyMatrix4(matrice).toArray());
    obstacles.push({ dir, rayon: 0.1 });
  });
  poteaux.castShadow = true;
  poteaux.frustumCulled = ampoules.frustumCulled = false;
  groupe.add(poteaux, ampoules);

  const halo = textureHalo();
  const reglagesHalo = { map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const geoHalos = new THREE.BufferGeometry();
  geoHalos.setAttribute('position', new THREE.Float32BufferAttribute(posLumieres, 3));
  groupe.add(new THREE.Points(geoHalos, new THREE.PointsMaterial({ ...reglagesHalo, color: '#ff9d4a', size: 1.5, opacity: 0.6 })));

  // ——— Lucioles ———
  const nbLucioles = mobile ? 70 : 160;
  const bases = [];
  for (let i = 0; i < nbLucioles; i++) {
    const dir = directionAuHasard(alea);
    bases.push({ dir, r: RAYON + hauteur(dir) + 0.35 + alea() * 1.3, cote: tangente(dir), phase: alea() * 20 });
  }
  const geoLucioles = new THREE.BufferGeometry();
  const posLucioles = new THREE.Float32BufferAttribute(new Float32Array(nbLucioles * 3), 3);
  geoLucioles.setAttribute('position', posLucioles);
  const lucioles = new THREE.Points(geoLucioles, new THREE.PointsMaterial({ ...reglagesHalo, color: '#ffe08a', size: 0.2 }));
  lucioles.frustumCulled = false;
  groupe.add(lucioles);

  function animer(t) {
    temps.value = t;
    bases.forEach((b, i) => {
      const s = t * 0.5 + b.phase;
      position.copy(b.dir).multiplyScalar(b.r + Math.sin(s * 1.7) * 0.25).addScaledVector(b.cote, Math.sin(s) * 0.7);
      posLucioles.setXYZ(i, position.x, position.y, position.z);
    });
    posLucioles.needsUpdate = true;
  }

  // Position au sol de chaque site
  for (const site of sites) site.pos = site.dir.clone().multiplyScalar(RAYON + hauteur(site.dir));

  return { groupe, hauteur, sites, obstacles, animer, matiere };
}
