import * as THREE from 'three';
import { creerAlea, fusionner, piece, textureHalo } from './outils';

const PLEIN_ECRAN = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** Tunnel de lumière dessiné par-dessus l'image pendant le voyage. */
export function creerTunnel() {
  const uniforms = {
    uCouleur: { value: new THREE.Color() },
    uTemps: { value: 0 },
    uForce: { value: 0 },
    uFormat: { value: 1 },
    uCalme: { value: 0 },
  };
  const scene = new THREE.Scene();
  const ecran = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: PLEIN_ECRAN,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform vec3 uCouleur;
        uniform float uTemps, uForce, uFormat, uCalme;
        float hasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          vec2 p = (vUv - 0.5) * vec2(uFormat, 1.0);
          float r = length(p);
          float a = atan(p.y, p.x) / 6.28318 + 0.5 + r * 0.15;
          float traits = 0.0;
          for (int i = 0; i < 3; i++) {
            float n = 48.0 + float(i) * 34.0;
            float id = floor(a * n);
            float h = hasard(vec2(id, float(i)));
            float avance = fract(h * 9.0 + uTemps * (0.7 + h) - 0.35 / (r + 0.12));
            traits += smoothstep(0.75, 1.0, avance) * smoothstep(0.5, 0.05, abs(fract(a * n) - 0.5)) * smoothstep(0.03, 0.3, r);
          }
          vec3 couleur = uCouleur * (0.25 + 1.4 * traits) + vec3(1.0, 0.96, 0.92) * exp(-r * 7.0) * uForce * 1.4;
          couleur = mix(couleur, uCouleur * 0.12, uCalme);
          // Le tunnel s'ouvre depuis le centre.
          float ouvert = smoothstep(uForce * 1.35 - 0.3, uForce * 1.35 - 0.02, r);
          float alpha = mix(1.0 - ouvert, uForce, uCalme);
          gl_FragColor = vec4(couleur, clamp(alpha, 0.0, 1.0));
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  ecran.frustumCulled = false;
  scene.add(ecran);
  return { scene, camera: new THREE.Camera(), uniforms };
}

/** L'endroit où l'on arrive derrière un portail : une seule scène, aux couleurs du projet. */
export function creerDimension({ mobile }) {
  const alea = creerAlea(77);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  const couleur = { value: new THREE.Color() };
  const temps = { value: 0 };

  const fond = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { uCouleur: couleur, uTemps: temps },
      depthTest: false,
      depthWrite: false,
      vertexShader: PLEIN_ECRAN,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform vec3 uCouleur;
        uniform float uTemps;
        float hasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bruit(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x),
                     mix(hasard(i + vec2(0, 1)), hasard(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          vec2 q = vUv * vec2(3.0, 2.0);
          float n = bruit(q + uTemps * 0.03) * 0.6 + bruit(q * 2.6 - uTemps * 0.04) * 0.4;
          vec3 nuit = mix(vec3(0.075, 0.022, 0.12), vec3(0.008, 0.007, 0.03), smoothstep(0.0, 0.9, vUv.y));
          vec3 c = nuit + uCouleur * (0.06 + 0.5 * smoothstep(0.4, 0.95, n)) * (1.15 - vUv.y);
          // Reste de crépuscule en bas de l'image
          c += vec3(0.55, 0.13, 0.08) * pow(1.0 - vUv.y, 5.0);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  fond.frustumCulled = false;
  fond.renderOrder = -10;
  scene.add(fond);

  scene.add(new THREE.HemisphereLight('#b79cff', '#4a2038', 1.6));
  const soleil = new THREE.DirectionalLight('#ffb27a', 2.4);
  soleil.position.set(-4, 5, 6);
  scene.add(soleil);
  const lueur = new THREE.PointLight('#ffffff', 60, 24, 1.5);
  lueur.position.set(0, 0, -2);
  scene.add(lueur);

  // Cristaux qui flottent autour de la fenêtre
  const nb = mobile ? 26 : 54;
  const matCristal = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.25, metalness: 0.2, emissiveIntensity: 0.35 });
  const cristaux = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.32, 0).scale(0.6, 1.5, 0.6), matCristal, nb);
  cristaux.frustumCulled = false;
  const infos = Array.from({ length: nb }, () => {
    const angle = alea() * Math.PI * 2;
    const r = 4 + alea() * 7;
    return {
      x: Math.cos(angle) * r * 1.35, y: Math.sin(angle) * r * 0.8, z: -1 - alea() * 9,
      e: 0.5 + alea() * 1.5, phase: alea() * 9,
    };
  });
  scene.add(cristaux);

  // Anneaux derrière la fenêtre
  const matAnneau = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, toneMapped: false });
  const anneaux = [4.6, 5.7, 7.1].map((r, i) => {
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 6, 120), matAnneau);
    anneau.position.z = -4 - i;
    scene.add(anneau);
    return anneau;
  });

  // Poussière d'étoiles
  const nbGrains = mobile ? 140 : 360;
  const places = Array.from({ length: nbGrains }, () => [(alea() - 0.5) * 30, (alea() - 0.5) * 18, -alea() * 14 + 2]).flat();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  const matGrains = new THREE.PointsMaterial({
    map: textureHalo(), size: 0.13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const grains = new THREE.Points(geo, matGrains);
  scene.add(grains);

  // L'îlot du renard
  const ilot = new THREE.Group();
  const roche = new THREE.Mesh(
    fusionner([
      piece(new THREE.CylinderGeometry(0.95, 0.9, 0.16, 11), '#4d8a55', { y: -0.08 }),
      piece(new THREE.ConeGeometry(0.88, 1.2, 9), '#6f5a72', { y: -0.75, rx: Math.PI }),
      piece(new THREE.IcosahedronGeometry(0.15, 0), '#8f7f98', { x: -0.6, y: 0.04, z: 0.2 }),
      piece(new THREE.SphereGeometry(0.1, 8, 4, 0, 6.3, 0, 1.6), '#e2504f', { x: 0.62, y: 0.12, z: 0.35 }),
      piece(new THREE.CylinderGeometry(0.03, 0.04, 0.14, 6), '#f3e3d0', { x: 0.62, y: 0.06, z: 0.35 }),
    ]),
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  );
  roche.receiveShadow = true;
  ilot.add(roche);
  scene.add(ilot);

  function habiller(teinte) {
    couleur.value.set(teinte);
    matCristal.color.set(teinte).lerp(new THREE.Color('#ffffff'), 0.15);
    matCristal.emissive.set(teinte);
    matAnneau.color.set(teinte);
    matGrains.color.set(teinte).lerp(new THREE.Color('#ffffff'), 0.5);
    lueur.color.set(teinte);
  }

  function cadrer(format) {
    camera.aspect = format;
    camera.updateProjectionMatrix();
    const demiHauteur = Math.tan(THREE.MathUtils.degToRad(25)) * 8;
    // Dans le coin en bas à gauche, à côté de la fenêtre.
    ilot.position.set(Math.min(-0.2, -demiHauteur * format + 0.98), -demiHauteur + 0.95, 0);
    ilot.scale.setScalar(format < 0.8 ? 0.62 : 0.88);
  }

  const matrice = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const place = new THREE.Vector3();
  const echelle = new THREE.Vector3();
  const souris = new THREE.Vector2();

  function animer(dt, t, sourisX, sourisY) {
    temps.value = t;
    infos.forEach((c, i) => {
      place.set(c.x, c.y + Math.sin(t * 0.5 + c.phase) * 0.3, c.z);
      rotation.setFromEuler(euler.set(t * 0.12 + c.phase, t * 0.2 + c.phase, 0));
      cristaux.setMatrixAt(i, matrice.compose(place, rotation, echelle.setScalar(c.e)));
    });
    cristaux.instanceMatrix.needsUpdate = true;
    anneaux.forEach((a, i) => a.rotation.set(Math.sin(t * 0.2 + i) * 0.35, Math.cos(t * 0.17 + i) * 0.35, 0));
    grains.rotation.z = t * 0.012;
    souris.x += (sourisX - souris.x) * Math.min(1, dt * 3);
    souris.y += (sourisY - souris.y) * Math.min(1, dt * 3);
    camera.position.set(souris.x * 0.45, souris.y * 0.25, 8);
    camera.lookAt(0, 0, -2);
  }

  return { scene, camera, ilot, habiller, cadrer, animer };
}
