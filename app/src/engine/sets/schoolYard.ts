// SET novo (remake V3, 2026-12-12): escola diurna de brinquedo — predio pastel
// com janelas repetidas ao fundo, quadra/patio/percurso no chao, arquibancada,
// cerca, arvores e nuvens. Mesmo estilo do commonStreet; deterministico.
// Variantes por setParams.variant: "patio" | "quadra" | "percurso".
// Atores ficam em z -0,5..-5,5; predio em z ~-20.
import * as THREE from "three";

export type SchoolYardParams = { variant?: "patio" | "quadra" | "percurso"; seed?: number };

// Cache de materiais/geometrias por chave: dezenas de caixas repetidas nao
// criam dezenas de programas/buffers identicos (mesmo pixel, menos trabalho).
const MATS = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, rough = 0.9) => {
  const k = color + "|" + rough;
  let m = MATS.get(k);
  if (!m) MATS.set(k, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })));
  return m;
};
const GEOS = new Map<string, THREE.BoxGeometry>();
const boxGeo = (sx: number, sy: number, sz: number) => {
  const k = sx + "x" + sy + "x" + sz;
  let g = GEOS.get(k);
  if (!g) GEOS.set(k, (g = new THREE.BoxGeometry(sx, sy, sz)));
  return g;
};
const box = (scene: THREE.Scene, color: string, sx: number, sy: number, sz: number,
             x: number, y: number, z: number, rough = 0.9) => {
  const m = new THREE.Mesh(boxGeo(sx, sy, sz), mat(color, rough));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  return m;
};

const tree = (scene: THREE.Scene, x: number, z: number, s = 1) => {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, 2.2 * s, 8), mat("#8a5a34"));
  trunk.position.set(x, 1.1 * s, z);
  trunk.castShadow = true;
  scene.add(trunk);
  for (const [dx, dy, r, c] of [[0, 3.4, 1.7, "#3f9c4f"], [-1.0, 2.7, 1.15, "#57b368"], [1.0, 2.8, 1.2, "#2f8f46"]] as const) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(r * s, 14, 10), mat(c));
    f.position.set(x + dx * s, dy * s, z);
    f.castShadow = true; f.receiveShadow = true;
    scene.add(f);
  }
};

const cloud = (scene: THREE.Scene, x: number, y: number, z: number, s: number) => {
  const m = mat("#ffffff", 1);
  for (const [dx, dy, r] of [[0, 0, 2.2], [-2.0, -0.3, 1.5], [2.0, -0.25, 1.6], [0.7, 0.7, 1.4]] as const) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r * s, 14, 10), m);
    p.scale.y = 0.55;
    p.position.set(x + dx * s, y + dy * s, z);
    scene.add(p);
  }
};

/** predio da escola: bloco principal + alas, janelas em grade, porta central, letreiro */
const schoolBuilding = (scene: THREE.Scene) => {
  const z = -21;
  box(scene, "#fde8c8", 34, 13, 6, 0, 6.5, z);                 // bloco principal creme
  box(scene, "#f7d9b0", 12, 9, 6, -22, 4.5, z + 1);            // ala esquerda
  box(scene, "#f7d9b0", 12, 9, 6, 22, 4.5, z + 1);             // ala direita
  box(scene, "#c65d4e", 35.5, 1.1, 7.2, 0, 13.5, z);           // platibanda terracota
  box(scene, "#c65d4e", 13, 0.9, 7, -22, 9.4, z + 1);
  box(scene, "#c65d4e", 13, 0.9, 7, 22, 9.4, z + 1);
  box(scene, "#2f6db4", 12, 1.7, 0.4, 0, 11.6, z + 3.1);       // letreiro azul
  box(scene, "#facc15", 10.6, 0.5, 0.45, 0, 11.6, z + 3.12);   // faixa do letreiro
  const front = z + 3;
  for (const x of [-14, -10.5, -7, -3.5, 3.5, 7, 10.5, 14])
    for (const y of [9.6, 6.4]) {
      box(scene, "#ffffff", 2.1, 2.5, 0.14, x, y, front + 0.05);
      box(scene, "#9fd4ee", 1.8, 2.2, 0.16, x, y, front + 0.07, 0.35);
      box(scene, "#ffffff", 0.16, 2.2, 0.18, x, y, front + 0.08);
    }
  for (const sx of [-22, 22]) for (const dx of [-3.4, 0, 3.4]) for (const y of [6.6, 3.6]) {
    box(scene, "#ffffff", 1.9, 2.2, 0.14, sx + dx, y, front + 1.05);
    box(scene, "#9fd4ee", 1.6, 1.9, 0.16, sx + dx, y, front + 1.07, 0.35);
  }
  box(scene, "#2f6db4", 3.6, 5.2, 0.25, 0, 2.6, front + 0.08); // porta dupla azul
  box(scene, "#facc15", 0.22, 0.22, 0.14, -0.35, 2.6, front + 0.24);
  box(scene, "#facc15", 0.22, 0.22, 0.14, 0.35, 2.6, front + 0.24);
  box(scene, "#e8edf2", 6.5, 0.35, 2.2, 0, 0.18, front + 1.1); // degrau
  box(scene, "#f7d9b0", 34.4, 0.5, 6.4, 0, 0.25, z);           // rodape
  // bandeira no mastro ao lado da porta
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 11, 8), mat("#3f4a57", 0.6));
  pole.position.set(6.5, 5.5, -15.5);
  pole.castShadow = true;
  scene.add(pole);
  box(scene, "#22c55e", 2.6, 1.5, 0.08, 7.9, 10.1, -15.5);
  box(scene, "#facc15", 1.1, 1.1, 0.1, 7.9, 10.1, -15.5);
};

const bleachers = (scene: THREE.Scene, x: number, z: number) => {
  const cols = ["#38bdf8", "#f472b6", "#facc15", "#4ade80"];
  for (let i = 0; i < 4; i++)
    box(scene, cols[i], 13, 0.85, 1.5, x, 0.45 + i * 0.95, z - i * 1.45);
  box(scene, "#475569", 13.4, 0.3, 0.3, x, 4.6, z - 5.6);
};

const hoop = (scene: THREE.Scene, x: number, z: number) => {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 7.6, 8), mat("#3f4a57", 0.6));
  pole.position.set(x, 3.8, z);
  pole.castShadow = true;
  scene.add(pole);
  box(scene, "#ffffff", 2.6, 1.8, 0.16, x, 7.0, z + 0.7);
  box(scene, "#dc2626", 1.2, 0.9, 0.18, x, 6.8, z + 0.72);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 18), mat("#ea580c", 0.5));
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, 6.25, z + 1.35);
  scene.add(rim);
};

export const buildSchoolYard = (scene: THREE.Scene, p: SchoolYardParams = {}) => {
  const variant = p.variant ?? "quadra";
  // grama base
  const base = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#57a85a"));
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, -0.02, -40);
  base.receiveShadow = true;
  scene.add(base);

  if (variant === "quadra") {
    box(scene, "#2f9e6e", 46, 0.12, 30, 0, 0.04, -3);                    // piso verde
    box(scene, "#f4f7fa", 30, 0.05, 0.45, 0, 0.12, -3);                  // linha central
    box(scene, "#f4f7fa", 0.45, 0.05, 20, -15, 0.12, -3);
    box(scene, "#f4f7fa", 0.45, 0.05, 20, 15, 0.12, -3);
    box(scene, "#f4f7fa", 30.45, 0.05, 0.45, 0, 0.12, -13);
    box(scene, "#f4f7fa", 30.45, 0.05, 0.45, 0, 0.12, 7);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 6, 36), mat("#f4f7fa"));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.13, -3);
    ring.receiveShadow = true;
    scene.add(ring);
    hoop(scene, -13.5, -9);
    hoop(scene, 13.5, -9);
  } else if (variant === "percurso") {
    box(scene, "#f2c879", 52, 0.12, 32, 0, 0.04, -3);                    // areia do percurso
    for (let x = -18; x <= 18; x += 4.5) box(scene, "#e8b25e", 2.2, 0.05, 26, x, 0.11, -3);
    box(scene, "#dc2626", 40, 0.06, 0.7, 0, 0.13, 3.5);                  // linha de largada
    for (let x = -19; x <= 19; x += 2.4) box(scene, "#ffffff", 1.2, 0.07, 0.7, x, 0.14, 3.5);
    for (const x of [-16, -8, 0, 8, 16]) {                               // cones
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 10), mat("#ea580c"));
      cone.position.set(x, 0.75, 5.5);
      cone.castShadow = true;
      scene.add(cone);
      box(scene, "#ffffff", 0.75, 0.28, 0.75, x, 0.72, 5.5);
    }
  } else {
    box(scene, "#dde3ea", 52, 0.12, 32, 0, 0.04, -3);                    // patio de concreto claro
    for (let x = -24; x <= 24; x += 6) box(scene, "#c3ccd8", 0.12, 0.04, 30, x, 0.11, -3);
    for (let z = -16; z <= 10; z += 6) box(scene, "#c3ccd8", 50, 0.04, 0.12, 0, 0.11, z);
    box(scene, "#facc15", 14, 0.05, 0.5, 0, 0.12, -12.5);                // faixa amarela do mural
  }

  schoolBuilding(scene);
  bleachers(scene, -17.5, -10.5);
  bleachers(scene, 17.5, -10.5);
  // cerca baixa atras da area de cena + cerca-viva
  for (let x = -26; x <= 26; x += 3.25) box(scene, "#94a3b8", 0.18, 2.6, 0.18, x, 1.3, -14.6);
  box(scene, "#94a3b8", 53, 0.18, 0.18, 0, 2.55, -14.6);
  for (const x of [-20, -12, 12, 20]) box(scene, "#2f8f46", 6.5, 1.0, 0.9, x, 0.55, -13.6);
  tree(scene, -14.5, -12.5, 1.1); tree(scene, 14.5, -12.5, 1.1);
  tree(scene, -26, -9, 1.4); tree(scene, 26, -9, 1.4);
  cloud(scene, -20, 22, -54, 1.5); cloud(scene, 5, 25, -60, 1.9); cloud(scene, 27, 21, -52, 1.3);
};
