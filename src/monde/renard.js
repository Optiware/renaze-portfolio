import * as THREE from 'three';

const ORANGE = new THREE.Color('#f0762b');
const ORANGE_SOMBRE = new THREE.Color('#c9501a');
const CREME = new THREE.Color('#fff0dc');
const BRUN = new THREE.Color('#3a2220');

const doux = THREE.MathUtils.smoothstep;
const melange = THREE.MathUtils.lerp;

/**
 * Fourrure en couches : la même forme est dessinée plusieurs fois, un peu plus grosse
 * à chaque fois, et on ne garde que les points qui tombent sur un « poil ».
 */
const VERTEX = /* glsl */ `
  attribute vec3 color;
  attribute float aLongueur;
  uniform float uCouches, uLongueur;
  uniform vec3 uHaut, uVent;
  uniform vec2 uCourbe;
  uniform vec3 uPeigne;
  varying vec3 vBase, vCouleur, vNormale, vVue;
  varying float vCouche;

  void main() {
    vCouche = float(gl_InstanceID) / (uCouches - 1.0);
    vBase = position;
    vCouleur = color;
    // Les poils partent droits puis se couchent dans le sens du peigne.
    float poil = aLongueur * uLongueur;
    vec3 couche = uPeigne - normal * dot(uPeigne, normal);
    vec3 p = position + poil * (normal * vCouche * (1.0 - 0.35 * vCouche) + couche * vCouche * vCouche);

    // La queue se plie de plus en plus vers son bout.
    float loin = max(0.0, -p.z);
    p.x += uCourbe.x * loin * loin;
    p.y += uCourbe.y * loin * loin;

    vec4 monde = modelMatrix * vec4(p, 1.0);
    float souplesse = aLongueur * uLongueur * vCouche * vCouche;
    monde.xyz += (uVent - uHaut * 0.35) * souplesse;
    vNormale = normalize(mat3(modelMatrix) * normal);
    vVue = cameraPosition - monde.xyz;
    gl_Position = projectionMatrix * viewMatrix * monde;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uHaut, uSoleil;
  uniform float uDensite;
  varying vec3 vBase, vCouleur, vNormale, vVue;
  varying float vCouche;

  float hasard(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 q = vBase * uDensite;
    vec3 cellule = floor(q);
    float alea = hasard(cellule);
    vec3 decalage = 0.25 * vec3(alea - 0.5, fract(alea * 7.3) - 0.5, fract(alea * 13.7) - 0.5);
    float distance = length(fract(q) - 0.5 - decalage);
    float longueur = 0.6 + 0.4 * alea;
    if (vCouche > 0.0 && distance > 0.85 * sqrt(max(0.0, 1.0 - vCouche / longueur))) discard;

    vec3 n = normalize(vNormale);
    vec3 vue = normalize(vVue);
    float soleil = clamp(dot(n, uSoleil) * 0.55 + 0.45, 0.0, 1.0);
    float ciel = 0.5 + 0.5 * dot(n, uHaut);
    float bord = pow(1.0 - clamp(dot(n, vue), 0.0, 1.0), 2.5);
    vec3 lumiere = vec3(1.75, 1.02, 0.66) * soleil * soleil
                 + mix(vec3(0.34, 0.20, 0.30), vec3(0.50, 0.36, 0.66), ciel);
    vec3 couleur = vCouleur * (0.62 + 0.48 * vCouche) * (0.92 + 0.16 * alea) * lumiere;
    couleur += (vec3(0.9, 0.34, 0.24) * soleil + vec3(0.12, 0.06, 0.2)) * bord * 0.55 * vCouche;
    gl_FragColor = vec4(couleur, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const invisible = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export function creerRenard({ mobile }) {
  const groupe = new THREE.Group();
  const corps = new THREE.Group();
  groupe.add(corps);

  const communs = {
    uHaut: { value: new THREE.Vector3(0, 1, 0) },
    uSoleil: { value: new THREE.Vector3(0, 0, 1) },
    uVent: { value: new THREE.Vector3() },
  };

  /** Donne à chaque sommet sa couleur et sa longueur de poil, puis crée les couches. */
  function poilue(geometrie, { couches, longueur, densite = 88, peigne = [0, -0.25, -0.95], peindre }) {
    const base = geometrie;
    const n = base.attributes.position.count;
    const couleurs = new Float32Array(n * 3);
    const longueurs = new Float32Array(n);
    const p = new THREE.Vector3();
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(base.attributes.position, i);
      longueurs[i] = peindre(p, c) ?? 1;
      c.toArray(couleurs, i * 3);
    }
    base.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
    base.setAttribute('aLongueur', new THREE.BufferAttribute(longueurs, 1));

    const nb = Math.max(6, Math.round(couches * (mobile ? 0.5 : 1)));
    const geo = new THREE.InstancedBufferGeometry();
    geo.setIndex(base.index);
    for (const nom of ['position', 'normal', 'color', 'aLongueur']) geo.setAttribute(nom, base.attributes[nom]);
    geo.instanceCount = nb;
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        ...communs,
        uCouches: { value: nb },
        uLongueur: { value: longueur },
        uDensite: { value: densite },
        uPeigne: { value: new THREE.Vector3(...peigne) },
        uCourbe: { value: new THREE.Vector2() },
      },
    }));
    mesh.frustumCulled = false;
    // Le corps sans poils suffit pour l'ombre.
    const ombre = new THREE.Mesh(base, invisible);
    ombre.castShadow = true;
    mesh.add(ombre);
    return mesh;
  }

  // ——— Corps en goutte ———
  const geoTorse = new THREE.SphereGeometry(0.25, 40, 28);
  geoTorse.scale(0.95, 0.98, 1.4);
  const torse = poilue(geoTorse, {
    couches: 32,
    longueur: 0.12,
    peindre: (p, c) => {
      const poitrail = doux(p.z, 0.02, 0.24) * doux(-p.y, -0.1, 0.08);
      const ventre = doux(-p.y, 0.1, 0.2);
      c.lerpColors(ORANGE, ORANGE_SOMBRE, doux(p.y, 0.1, 0.26) * 0.6).lerp(CREME, Math.max(poitrail, ventre));
      return 0.75 + poitrail * 0.75;
    },
  });
  torse.position.y = 0.44;
  corps.add(torse);

  // ——— Tête : une sphère dont on tire le museau et les joues ———
  const tete = new THREE.Group();
  tete.position.set(0, 0.74, 0.33);
  corps.add(tete);
  const geoTete = new THREE.SphereGeometry(0.255, 56, 40);
  const versMuseau = new THREE.Vector3(0, -0.2, 1).normalize();
  const p = new THREE.Vector3();
  const dir = new THREE.Vector3();
  for (let i = 0; i < geoTete.attributes.position.count; i++) {
    p.fromBufferAttribute(geoTete.attributes.position, i);
    dir.copy(p).normalize();
    const museau = Math.exp(-((dir.angleTo(versMuseau) / 0.34) ** 2));
    p.multiplyScalar(1 + museau * 0.62);
    const joues = Math.exp(-(((Math.abs(dir.x) - 0.82) / 0.3) ** 2) - ((dir.y + 0.28) / 0.35) ** 2);
    p.x *= 1.1 + joues * 0.2;
    p.y *= 0.93;
    geoTete.attributes.position.setXYZ(i, p.x, p.y, p.z);
  }
  geoTete.computeVertexNormals();
  // Orbites : pas de poils devant les yeux ni la truffe.
  const OEIL = new THREE.Vector3(0.115, 0.035, 0.212);
  const TRUFFE = new THREE.Vector3(0, -0.055, 0.415);
  tete.add(poilue(geoTete, {
    couches: 32,
    longueur: 0.085,
    densite: 100,
    peigne: [0, -0.35, -1.0],
    peindre: (q, c) => {
      const x = Math.abs(q.x);
      const creme = Math.max(
        doux(-q.y, -0.01 - x * 0.12, 0.05) * doux(q.z, -0.1, 0.06),
        doux(q.z, 0.27, 0.33) * doux(-q.y, -0.03, 0.02),
      );
      c.lerpColors(ORANGE, ORANGE_SOMBRE, doux(q.y, 0.1, 0.25) * 0.4).lerp(CREME, creme);
      const oeil = doux(Math.hypot(x - OEIL.x, q.y - OEIL.y, q.z - OEIL.z), 0.06, 0.12);
      const truffe = doux(q.distanceTo(TRUFFE), 0.05, 0.2);
      const joues = doux(x, 0.16, 0.3) * doux(-q.y, -0.08, 0.06);
      return oeil * truffe * (0.5 + joues * 1.35) * melange(1, 0.45, doux(q.z, 0.22, 0.34));
    },
  }));

  // ——— Yeux et truffe ———
  const noir = new THREE.MeshStandardMaterial({ color: '#120b10', roughness: 0.12, metalness: 0.1 });
  const blanc = new THREE.MeshBasicMaterial({ color: '#fff6ea', toneMapped: false });
  const yeux = [-1, 1].map((sens) => {
    const oeil = new THREE.Group();
    oeil.position.set(OEIL.x * sens, OEIL.y, OEIL.z);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.064, 24, 18), noir);
    globe.scale.set(0.92, 1.18, 0.62);
    const reflet = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 10, 8), blanc);
    reflet.position.set(0.016, 0.03, 0.032);
    const petit = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), blanc);
    petit.position.set(-0.016, -0.026, 0.034);
    oeil.add(globe, reflet, petit);
    oeil.rotation.y = 0.32 * sens;
    tete.add(oeil);
    return oeil;
  });
  const truffe = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), noir);
  truffe.position.copy(TRUFFE);
  truffe.scale.set(1.15, 0.8, 0.8);
  tete.add(truffe);

  // ——— Oreilles ———
  const oreilles = [-1, 1].map((sens) => {
    const geo = new THREE.ConeGeometry(0.105, 0.27, 24, 10);
    geo.translate(0, 0.13, 0);
    geo.scale(1, 1, 0.5);
    const oreille = poilue(geo, {
      couches: 11,
      longueur: 0.035,
      densite: 120,
      peigne: [0, 0.9, 0],
      peindre: (q, c) => {
        const interieur = doux(q.z, 0.008, 0.025) * (1 - doux(q.y, 0.13, 0.19));
        c.copy(ORANGE).lerp(CREME, interieur).lerp(BRUN, doux(q.y, 0.15, 0.2));
        return 1 - 0.7 * doux(q.y, 0.2, 0.26);
      },
    });
    oreille.position.set(0.15 * sens, 0.17, -0.02);
    oreille.rotation.set(-0.12, 0.25 * sens, -0.3 * sens);
    tete.add(oreille);
    return oreille;
  });

  // ——— Pattes ———
  const pattes = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sens, avant]) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.12 * sens, 0.34, avant > 0 ? 0.2 : -0.2);
    const geo = new THREE.CapsuleGeometry(0.052, 0.2, 8, 18, 6);
    geo.translate(0, -0.17, 0);
    const place = geo.attributes.position;
    for (let i = 0; i < place.count; i++) {
      // Le bout de la patte dépasse un peu vers l'avant.
      if (place.getY(i) < -0.25) place.setZ(i, place.getZ(i) * 1.35 + 0.018);
    }
    pivot.add(poilue(geo, {
      couches: 9,
      longueur: 0.035,
      densite: 115,
      peigne: [0, -0.8, 0],
      peindre: (q, c) => {
        c.copy(ORANGE).lerp(BRUN, doux(-q.y, 0.1, 0.18));
        return 0.9;
      },
    }));
    corps.add(pivot);
    return pivot;
  });

  // ——— Queue touffue ———
  const geoQueue = new THREE.SphereGeometry(1, 36, 40);
  geoQueue.rotateX(-Math.PI / 2);
  const placeQueue = geoQueue.attributes.position;
  for (let i = 0; i < placeQueue.count; i++) {
    p.fromBufferAttribute(placeQueue, i);
    const u = (1 - p.z) / 2; // 0 = attache, 1 = bout
    const largeur = 0.05 + 0.115 * Math.sin(Math.PI * Math.min(1, u ** 0.8));
    const rond = Math.sqrt(Math.max(1e-6, 1 - p.z * p.z));
    placeQueue.setXYZ(i, (p.x / rond) * largeur * Math.min(1, rond * 1.6), (p.y / rond) * largeur * Math.min(1, rond * 1.6), -u * 0.72);
  }
  geoQueue.computeVertexNormals();
  const queue = poilue(geoQueue, {
    couches: 38,
    longueur: 0.17,
    densite: 78,
    peigne: [0, 0, -1.1],
    peindre: (q, c) => {
      const u = -q.z / 0.72;
      c.lerpColors(ORANGE, ORANGE_SOMBRE, 0.25).lerp(CREME, doux(u, 0.68, 0.8));
      return 0.35 + 0.75 * doux(u, 0.05, 0.4);
    },
  });
  queue.position.set(0, 0.5, -0.27);
  queue.rotation.x = 0.35;
  corps.add(queue);
  const courbe = queue.material.uniforms.uCourbe.value;

  // ——— Animations ———
  let phase = 0;
  let assis = 0;
  let prochainClin = 2;
  let clin = 1;
  let retard = 0;

  /** etat : { vitesse, rotation, enLair, assis } */
  function animer(dt, t, etat) {
    const marche = Math.min(1, etat.vitesse / 3);
    const course = doux(etat.vitesse, 4, 7);
    phase += dt * (etat.vitesse * 2.6 + 0.001);
    assis += ((etat.assis ? 1 : 0) - assis) * Math.min(1, dt * 5);
    retard += (etat.rotation - retard) * Math.min(1, dt * 5);

    const souffle = Math.sin(t * 2.1) * 0.012;
    const rebond = Math.abs(Math.sin(phase)) * (0.035 + 0.05 * course) * marche;
    corps.position.y = rebond - assis * 0.1 + (etat.enLair ? 0.02 : 0);
    corps.rotation.x = -assis * 0.55 + Math.sin(phase * 2) * 0.03 * marche + (etat.enLair ? -0.18 : 0);
    corps.rotation.z = -retard * 0.1;
    torse.scale.setScalar(1 + souffle);

    // Trot : les pattes en diagonale avancent ensemble.
    pattes.forEach((patte, i) => {
      const avant = i < 2;
      const decalage = i === 0 || i === 3 ? 0 : Math.PI;
      const pas = Math.sin(phase + decalage) * (0.55 + 0.35 * course) * marche;
      const air = etat.enLair ? (avant ? -0.8 : 0.9) : 0;
      patte.rotation.x = melange(pas + air, avant ? 0.55 : -0.95, assis);
      patte.position.y = 0.34 + Math.max(0, Math.cos(phase + decalage)) * 0.04 * marche;
      patte.position.z = (avant ? 0.2 : -0.2) + (avant ? -0.02 : 0.08) * assis;
    });

    tete.rotation.x = assis * 0.5 - rebond * 0.8 + Math.sin(t * 0.9) * 0.03;
    tete.rotation.y = retard * 0.22 + Math.sin(t * 0.43) * 0.22 * (1 - marche);
    tete.rotation.z = Math.sin(t * 0.31) * 0.07 * (1 - marche);
    oreilles.forEach((o, i) => {
      const sens = i ? 1 : -1;
      const fremit = Math.max(0, Math.sin(t * 0.8 + i * 2.3) - 0.93) * Math.sin(t * 45) * 3;
      o.rotation.x = -0.12 - 0.35 * course;
      o.rotation.z = sens * (-0.3 + fremit * 0.3);
    });

    prochainClin -= dt;
    if (prochainClin < 0) prochainClin = 1.8 + Math.random() * 3.5;
    clin += ((prochainClin < 0.12 ? 0.08 : 1) - clin) * Math.min(1, dt * 28);
    yeux.forEach((oeil) => { oeil.scale.y = clin; });

    courbe.x = Math.sin(t * 1.6 + phase * 0.5) * (0.28 + 0.2 * marche) - retard * 0.5 + assis * 0.9;
    courbe.y = melange(0.55 + Math.sin(t * 1.1) * 0.1 - course * 0.35 + rebond * 2, 0.75, assis);
    queue.rotation.x = melange(0.35 - 0.25 * course, 0.2, assis);
  }

  return { groupe, animer, uniforms: communs };
}
