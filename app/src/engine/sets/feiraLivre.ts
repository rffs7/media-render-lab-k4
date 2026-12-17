// SET novo (video 03, regra do Rafael 2026-12-13: cenario muda com a historia):
// feira livre de domingo — barracas com toldo listrado colorido, caixas de
// frutas, melancias, rua de paralelepipedo claro onde os atores ficam
// (z -0,5..-5,5). Cor chapada de brinquedo, sem asset externo, deterministico.
import * as THREE from "three";

export type FeiraLivreParams = { seed?: number; variant?: "barracas" | "pastel" | "flores" };

const MATS = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, rough = 0.9) => {
  const k = color + "|" + rough;
  let m = MATS.get(k);
  if (!m) MATS.set(k, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })));
  return m;
};
const GEOS = new Map<string, THREE.BoxGeometry>();
const box = (scene: THREE.Scene, color: string, sx: number, sy: number, sz: number,
             x: number, y: number, z: number, rough = 0.9, rotZ = 0) => {
  const k = sx + "x" + sy + "x" + sz;
  let geo = GEOS.get(k);
  if (!geo) GEOS.set(k, (geo = new THREE.BoxGeometry(sx, sy, sz)));
  const m = new THREE.Mesh(geo, mat(color, rough));
  m.position.set(x, y, z);
  if (rotZ) m.rotation.z = rotZ;
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  return m;
};
const ball = (scene: THREE.Scene, color: string, r: number, x: number, y: number, z: number, sy = 1) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color));
  m.scale.y = sy;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  return m;
};

const TOLDOS: [string, string][] = [
  ["#e11d48", "#ffffff"], ["#f59e0b", "#ffffff"], ["#16a34a", "#ffffff"],
  ["#0284c7", "#ffffff"], ["#db2777", "#ffffff"], ["#65a30d", "#ffffff"],
];
const FRUTAS = ["#f97316", "#dc2626", "#facc15", "#65a30d", "#a855f7", "#f43f5e"];

// barraca: balcao de madeira, 4 postes, toldo listrado inclinado, caixas de fruta
const barraca = (scene: THREE.Scene, x: number, z: number, i: number, w = 7) => {
  const [c1, c2] = TOLDOS[i % TOLDOS.length];
  box(scene, "#a16207", w, 1.5, 2.2, x, 0.95, z);                 // balcao
  box(scene, "#ca8a04", w + 0.3, 0.22, 2.5, x, 1.8, z);           // tampo
  for (const dx of [-w / 2 + 0.25, w / 2 - 0.25]) for (const dz of [-1.15, 1.15])
    box(scene, "#78716c", 0.22, 5.6, 0.22, x + dx, 2.8, z + dz);  // postes
  for (let s = 0; s < 8; s++)                                     // toldo listrado
    box(scene, s % 2 ? c2 : c1, w / 8 + 0.04, 0.16, 4.4,
        x - w / 2 + (s + 0.5) * (w / 8), 5.85, z, 0.95);
  box(scene, c1, w + 0.4, 0.75, 0.14, x, 5.35, z + 2.18);         // saia do toldo
  for (let cx = 0; cx < 3; cx++) {                                // caixas com fruta
    const bx = x - w / 3 + cx * (w / 3);
    box(scene, "#b45309", 1.9, 0.55, 1.5, bx, 2.2, z + 0.25);
    for (let f = 0; f < 6; f++)
      ball(scene, FRUTAS[(i + cx + f) % FRUTAS.length], 0.3,
           bx - 0.6 + (f % 3) * 0.6, 2.62, z + 0.02 + Math.floor(f / 3) * 0.55);
  }
};

const melancias = (scene: THREE.Scene, x: number, z: number) => {
  for (const [dx, dy, dz] of [[-1.1, 0.75, 0], [0.4, 0.75, 0.3], [1.7, 0.75, -0.2], [-0.35, 2.0, 0.15], [1.0, 2.0, 0]] as const) {
    ball(scene, "#22c55e", 0.85, x + dx, dy, z + dz, 0.88);
    for (const a of [-0.55, -0.2, 0.2, 0.55])
      box(scene, "#14532d", 0.16, 1.25, 0.1, x + dx + Math.sin(a) * 0.8, dy, z + dz + Math.cos(a) * 0.8);
  }
  box(scene, "#92400e", 4.6, 0.28, 2.2, x + 0.3, 0.14, z);
};

const flores = (scene: THREE.Scene, x: number, z: number) => {
  for (let b = 0; b < 4; b++) {
    const bx = x - 2.4 + b * 1.6;
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 1.1, 10), mat("#64748b", 0.6));
    bucket.position.set(bx, 0.55, z);
    bucket.castShadow = true;
    scene.add(bucket);
    for (let f = 0; f < 5; f++)
      ball(scene, FRUTAS[(b * 2 + f) % FRUTAS.length], 0.3,
           bx - 0.35 + (f % 3) * 0.35, 1.55 + (f % 2) * 0.3, z - 0.2 + Math.floor(f / 3) * 0.4);
    box(scene, "#16a34a", 0.5, 0.7, 0.5, bx, 1.15, z);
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

export const buildFeiraLivre = (scene: THREE.Scene, p: FeiraLivreParams = {}) => {
  const variant = p.variant ?? "barracas";
  const base = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#8fbc7a"));
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, -0.02, -40);
  base.receiveShadow = true;
  scene.add(base);
  // rua da feira (paralelepipedo claro) onde os atores ficam
  box(scene, "#9a8f7d", 160, 0.06, 30, 0, 0.01, 2);               // asfalto quente da rua
  for (let i = 0; i < 90; i++)                                     // remendos/manchas deterministicas
    box(scene, i % 2 ? "#8d8271" : "#a89b86", 1.6 + (i % 5) * 0.7, 0.03, 1.1 + (i % 3) * 0.6,
        -34 + (i * 7.3) % 68, 0.05, -8 + (i * 3.7) % 20);
  box(scene, "#f5f0e1", 160, 0.04, 0.45, 0, 0.05, 5.5);            // faixa pintada da rua
  box(scene, "#cbbfa5", 160, 0.35, 1.1, 0, 0.17, -8.6);            // meio-fio das barracas
  // fileira de barracas ao fundo + laterais
  barraca(scene, -16, -11, 0); barraca(scene, -8, -11.5, 1);
  barraca(scene, 0, -12, 2, 8.5); barraca(scene, 8.5, -11.5, 3);
  barraca(scene, 16.5, -11, 4);
  barraca(scene, -24, -13, 5); barraca(scene, 24.5, -13, 0);
  if (variant === "pastel") {
    melancias(scene, 8.5, -6.5); flores(scene, -8.5, -6.8);
    box(scene, "#facc15", 6.4, 1.7, 0.18, 0, 7.6, -9.6);            // placa da barraca
    box(scene, "#b45309", 6.4, 0.28, 0.2, 0, 6.85, -9.6);
    for (const px of [-2.1, 0, 2.1]) {                              // pasteis na placa
      box(scene, "#f59e0b", 1.5, 0.95, 0.14, px, 7.6, -9.48, 0.9, 0.18);
      box(scene, "#d97706", 1.5, 0.2, 0.15, px, 7.18, -9.48, 0.9, 0.18);
    }
    box(scene, "#78716c", 2.6, 1.5, 1.8, 4.6, 0.75, -5.6, 0.5);     // fritadeira
    box(scene, "#f59e0b", 2.3, 0.18, 1.5, 4.6, 1.55, -5.6, 0.35);   // oleo fervendo
    for (let i = 0; i < 7; i++) ball(scene, "#fde68a", 0.17, 3.8 + (i % 4) * 0.55, 1.72, -5.9 + Math.floor(i / 4) * 0.6);
    box(scene, "#fbbf24", 1.15, 0.75, 0.16, 4.6, 1.85, -5.6, 0.9, 0.25); // pastel fritando
  }
  else if (variant === "flores") { flores(scene, 0, -7.2); melancias(scene, -8.5, -6.5); }
  else { melancias(scene, -8.5, -6.5); flores(scene, 8.5, -6.8); }
  // caixas empilhadas e sacolas pelo caminho
  for (const [x, z, h] of [[-5.5, -5.8, 2], [5.8, -6.2, 3], [12, -5.5, 2]] as const)
    for (let i = 0; i < h; i++) box(scene, i % 2 ? "#b45309" : "#d97706", 1.8, 0.8, 1.4, x, 0.4 + i * 0.82, z);
  // bandeirinhas de festa junina sobre a rua
  for (const zz of [-9.5]) {
    box(scene, "#57534e", 44, 0.07, 0.07, 0, 9.4, zz);
    for (let i = 0; i < 16; i++)
      box(scene, FRUTAS[i % FRUTAS.length], 0.85, 1.05, 0.06, -20 + i * 2.65, 8.75, zz, 0.95, (i % 2 ? 1 : -1) * 0.06);
  }
  cloud(scene, -18, 21, -52, 1.5); cloud(scene, 7, 24, -58, 1.9); cloud(scene, 26, 20, -50, 1.3);
};
