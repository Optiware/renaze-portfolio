import * as THREE from 'three';

/** Ciel de crépuscule : le dégradé et le soleil suivent le « haut » du renard. */
export function creerCiel() {
  const materiau = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uHaut: { value: new THREE.Vector3(0, 1, 0) },
      uSoleil: { value: new THREE.Vector3(0, 0, 1) },
      uTemps: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0);
        gl_Position.z = gl_Position.w * 0.99999;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDirection;
      uniform vec3 uHaut, uSoleil;
      uniform float uTemps;

      float hasard(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float couche(vec3 i, vec2 f) {
        return mix(mix(hasard(i), hasard(i + vec3(1, 0, 0)), f.x),
                   mix(hasard(i + vec3(0, 1, 0)), hasard(i + vec3(1, 1, 0)), f.x), f.y);
      }
      float bruit(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(couche(i, f.xy), couche(i + vec3(0, 0, 1), f.xy), f.z);
      }

      void main() {
        vec3 d = normalize(vDirection);
        float h = dot(d, uHaut);
        vec3 cote = cross(uHaut, uSoleil);
        vec2 tour = normalize(vec2(dot(d, cote), dot(d, uSoleil)) + 1e-5);
        float versSoleil = 0.5 + 0.5 * tour.y;

        // L'horizon d'une petite planète est bien plus bas que la ligne d'horizon.
        vec3 indigo = vec3(0.012, 0.010, 0.055);
        vec3 violet = vec3(0.105, 0.035, 0.205);
        vec3 rose = vec3(0.560, 0.105, 0.240);
        vec3 orange = vec3(1.000, 0.330, 0.110);
        vec3 ciel = mix(orange, rose, smoothstep(-0.55, -0.12 + 0.12 * versSoleil, h));
        ciel = mix(ciel, violet, smoothstep(-0.18, 0.30 + 0.12 * versSoleil, h));
        ciel = mix(ciel, indigo, smoothstep(0.22, 0.85, h));

        // Soleil
        vec3 centre = normalize(uSoleil - uHaut * 0.36);
        float angle = acos(clamp(dot(d, centre), -1.0, 1.0));
        ciel += vec3(1.0, 0.42, 0.14) * 0.65 * exp(-angle * 3.2);
        ciel = mix(ciel, vec3(1.0, 0.80, 0.48), smoothstep(0.170, 0.158, angle));

        // Nuages étirés
        float n = bruit(vec3(tour * 3.0 + uTemps * 0.008, h * 13.0));
        n = n * 0.6 + 0.4 * bruit(vec3(tour * 8.0 - uTemps * 0.012, h * 30.0));
        float bande = smoothstep(-0.42, -0.15, h) * smoothstep(0.42, 0.05, h);
        ciel = mix(ciel, mix(vec3(0.95, 0.30, 0.28), vec3(1.0, 0.62, 0.36), versSoleil),
                   smoothstep(0.54, 0.76, n) * bande * 0.5);

        // Étoiles
        vec3 grille = d * 95.0;
        vec3 cellule = floor(grille);
        float alea = hasard(cellule);
        float point = smoothstep(0.30, 0.0, length(fract(grille) - 0.5));
        float scintille = 0.65 + 0.35 * sin(uTemps * 2.0 + alea * 90.0);
        ciel += vec3(1.0, 0.92, 0.85) * step(0.984, alea) * point * scintille * smoothstep(0.05, 0.5, h);

        gl_FragColor = vec4(ciel, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), materiau);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms: materiau.uniforms };
}
