// SET novo (take de teste 10s, V3): rua comum diurna — casas pastel repetidas de
// frente para a camera (+Z), calcada, grama, meio-fio e faixa de pedestre onde os
// atores ficam (z -0,5..-5,5). Tudo cor chapada de brinquedo, sem asset externo.
// Deterministico: arrays fixos, sem Math.random (frame = funcao pura do numero).
import * as THREE from "three";

export type CommonStreetParams = { seed?: number };

const MATS = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, rough = 0.9) => {
  const k = color + "|" + rough;
  let m = MATS.get(k);
  if (!m) MATS.set(k, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })));
  return m;
};
const GEOS = new Map<string, THREE.BoxGeometry>();
const box = (scene: THREE.Scene, color: string, sx: number, sy: number, sz: number,
             x: number, y: number, z: number, rough = 0.9) => {
  const k = sx + "x" + sy + "x" + sz;
  let geo = GEOS.get(k);
  if (!geo) GEOS.set(k, (geo = new THREE.BoxGeometry(sx, sy, sz)));
  const m = new THREE.Mesh(geo, mat(color, rough));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  return m;
};

/** prisma de telhado: cumeeira ao longo de X, largura 1, altura 1, profundidade 1 */
const roofPrism = () => {
  const v = [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 1, 0, -0.5, 1, 0, -0.5, 0, -0.5, 0.5, 0, -0.5];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 5, 4, 3, 5, 3, 2, 4, 0, 3, 1, 5, 2]);
  const ng = g.toNonIndexed();
  ng.computeVertexNormals();
  return ng;
};

const WALLS = ["#f7d9c4", "#cde7f5", "#fdebb8", "#d9f2d0", "#f9d5e5", "#e4def7", "#ffe3c2"];
const ROOFS = ["#c65d4e", "#4e7fa6", "#d98e4a", "#5e9c6b", "#b45a7d", "#6b6fb8", "#c65d4e"];
const DOORS = ["#b4452f", "#2f6db4", "#3f9c5f", "#c94f7c", "#7a5fd0", "#d97c2b", "#2f8f8a"];
const HEIGHTS = [9, 10.5, 8.5, 11, 9.5, 10, 8.5];

const house = (scene: THREE.Scene, x: number, z: number, w: number, h: number, i: number) => {
  const wall = WALLS[i % WALLS.length], roofC = ROOFS[i % ROOFS.length];
  box(scene, wall, w, h, 6, x, h / 2, z);                                   // corpo
  const roof = new THREE.Mesh(roofPrism(), mat(roofC));
  roof.scale.set(w * 1.08, 2.6, 6.8);
  roof.position.set(x, h, z);
  roof.castShadow = true; roof.receiveShadow = true;
  scene.add(roof);
  const front = z + 3;                                                      // fachada (+Z)
  for (const dx of [-w / 4, w / 4]) for (const dy of [h * 0.68, h * 0.38]) {
    if (dy < 3.4 && Math.abs(dx) < w / 4 + 0.01 && dy === h * 0.38) continue; // porta no meio-baixo
    box(scene, "#ffffff", 1.5, 1.9, 0.12, x + dx, dy, front + 0.04);        // moldura
    box(scene, "#9fd4ee", 1.2, 1.6, 0.14, x + dx, dy, front + 0.06, 0.35);  // vidro
    box(scene, "#ffffff", 1.7, 0.16, 0.3, x + dx, dy - 1.02, front + 0.1);  // peitoril
  }
  box(scene, DOORS[i % DOORS.length], 1.5, 2.9, 0.16, x, 1.45, front + 0.05); // porta
  box(scene, "#facc15", 0.16, 0.16, 0.1, x + 0.5, 1.45, front + 0.16);        // macaneta
  box(scene, "#e8edf2", 2.2, 0.22, 1.0, x, 0.11, front + 0.5);                // degrau
  box(scene, wall, w * 1.02, 0.35, 6.1, x, 0.18, z);                         // rodape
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

const lamp = (scene: THREE.Scene, x: number, z: number) => {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.6, 8), mat("#3f4a57", 0.6));
  pole.position.set(x, 2.8, z);
  pole.castShadow = true;
  scene.add(pole);
  box(scene, "#3f4a57", 0.14, 0.14, 1.4, x, 5.6, z + 0.6, 0.6);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 9),
    new THREE.MeshStandardMaterial({ color: "#fff6d8", emissive: "#ffedb5", emissiveIntensity: 0.55, roughness: 0.4 }));
  bulb.position.set(x, 5.45, z + 1.25);
  scene.add(bulb);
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

export const buildCommonStreet = (scene: THREE.Scene, _p: CommonStreetParams = {}) => {
  // chao base (grama ao fundo e nas laterais)
  const base = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#57a85a"));
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, -0.02, -40);
  base.receiveShadow = true;
  scene.add(base);
  // rua de asfalto (primeiro plano, onde a camera esta)
  box(scene, "#646e7c", 160, 0.06, 42, 0, 0.01, 15.4);
  // faixa de pedestre sob os atores
  for (let x = -7.7; x <= 7.8; x += 2.2) box(scene, "#f4f7fa", 1.25, 0.05, 5.4, x, 0.055, -2.9);
  // linha central tracejada
  for (let x = -30; x <= 30; x += 4) box(scene, "#facc15", 2.0, 0.05, 0.32, x, 0.055, 2.6);
  // meio-fio + calcada com juntas
  box(scene, "#c9d1db", 160, 0.24, 0.5, 0, 0.12, -5.85);
  box(scene, "#dde3ea", 160, 0.2, 4.2, 0, 0.1, -8.2);
  for (let x = -32; x <= 32; x += 4) box(scene, "#b9c2cd", 0.09, 0.03, 4.2, x, 0.21, -8.2);
  // faixa de grama entre calcada e casas + cerca-viva
  box(scene, "#4fae5c", 160, 0.14, 5.6, 0, 0.07, -13.1);
  for (const x of [-15.5, -9, -2.5, 4, 10.5, 17]) box(scene, "#2f8f46", 5.2, 0.95, 0.8, x, 0.55, -10.7);
  // fileira principal de casas pastel + fileira distante mais alta
  for (let i = 0; i < 7; i++) house(scene, -19.5 + i * 6.5, -19, 6, HEIGHTS[i], i);
  for (let i = 0; i < 6; i++) house(scene, -24 + i * 9.5, -34, 8.5, 13 + (i % 3) * 2, i + 3);
  // arvores, postes e nuvens de brinquedo
  tree(scene, -11.5, -9.2, 1.05); tree(scene, 11.5, -9.2, 1.05);
  tree(scene, -22, -11, 1.35); tree(scene, 22, -11, 1.35);
  lamp(scene, -8.6, -6.4); lamp(scene, 8.6, -6.4);
  cloud(scene, -19, 21, -52, 1.5); cloud(scene, 6, 24, -58, 1.9); cloud(scene, 26, 20, -50, 1.3);
};
