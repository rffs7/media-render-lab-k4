// SET novo (video 04, aprovado pelo Rafael 2026-12-13): cantina de bairro —
// balcao com vitrine de vidro, geladeira, pia, mesas com banquetas, placa de
// precos, prateleira de potes, luminarias pendentes. Interior quente diurno,
// cor chapada de brinquedo, sem asset externo, deterministico.
// Atores atuam em z -0,5..-5,5; balcao em z=-6,2; parede de fundo z=-9,5.
import * as THREE from "three";

export type CantinaParams = { seed?: number; fridgeOpen?: boolean };

const MATS = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, rough = 0.9) => {
  const k = color + "|" + rough;
  let m = MATS.get(k);
  if (!m) MATS.set(k, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })));
  return m;
};
const GEOS = new Map<string, THREE.BoxGeometry>();
const box = (scene: THREE.Scene, color: string, sx: number, sy: number, sz: number,
             x: number, y: number, z: number, rough = 0.9, rotZ = 0, rotY = 0) => {
  const k = sx + "x" + sy + "x" + sz;
  let geo = GEOS.get(k);
  if (!geo) GEOS.set(k, (geo = new THREE.BoxGeometry(sx, sy, sz)));
  const m = new THREE.Mesh(geo, mat(color, rough));
  m.position.set(x, y, z);
  if (rotZ) m.rotation.z = rotZ;
  if (rotY) m.rotation.y = rotY;
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  return m;
};
const cyl = (scene: THREE.Scene, color: string, r: number, h: number,
             x: number, y: number, z: number, rough = 0.85, rotX = 0, rotZ = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18), mat(color, rough));
  m.position.set(x, y, z);
  if (rotX) m.rotation.x = rotX;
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

const DOCES = ["#f59e0b", "#db2777", "#facc15", "#65a30d", "#dc2626", "#a855f7", "#fbbf24", "#38bdf8"];

// lanchinho generico da vitrine (pao + recheio colorido), sem olhos
const lanchinho = (scene: THREE.Scene, x: number, y: number, z: number, c: string, s = 1) => {
  box(scene, "#e8a856", 1.15 * s, 0.34 * s, 0.85 * s, x, y + 0.42 * s, z);       // pao de cima
  box(scene, c, 1.25 * s, 0.2 * s, 0.92 * s, x, y + 0.16 * s, z);               // recheio
  box(scene, "#d98e3f", 1.15 * s, 0.3 * s, 0.85 * s, x, y - 0.08 * s, z);       // pao de baixo
};

const mesa = (scene: THREE.Scene, x: number, z: number) => {
  cyl(scene, "#f8fafc", 1.55, 0.16, x, 2.05, z, 0.5);                            // tampo redondo
  cyl(scene, "#0f766e", 1.62, 0.1, x, 1.94, z, 0.6);                             // borda teal
  cyl(scene, "#78716c", 0.16, 1.9, x, 0.95, z, 0.5);                             // pe
  cyl(scene, "#57534e", 0.7, 0.12, x, 0.06, z, 0.5);
  for (const [dx, dz] of [[-2.1, 0.4], [2.1, 0.4], [0, 2.2]] as const) {        // banquetas
    cyl(scene, "#dc2626", 0.62, 0.22, x + dx, 1.25, z + dz, 0.6);
    cyl(scene, "#78716c", 0.12, 1.15, x + dx, 0.58, z + dz, 0.5);
  }
  cyl(scene, "#38bdf8", 0.22, 0.6, x - 0.5, 2.45, z + 0.3, 0.4);                 // copo
  box(scene, "#facc15", 0.7, 0.18, 0.5, x + 0.55, 2.22, z - 0.2);                // pratinho com salgado
};

export const buildCantina = (scene: THREE.Scene, p: CantinaParams = {}) => {
  // piso xadrez creme/teal
  for (let ix = -8; ix < 8; ix++) for (let iz = -5; iz < 5; iz++)
    box(scene, (ix + iz) % 2 ? "#efe0c8" : "#7fb5ac", 2.02, 0.06, 2.02, ix * 2 + 1, 0.0, iz * 2 - 1, 0.7);
  // parede de fundo: creme em cima, faixa de azulejo teal embaixo
  box(scene, "#f7ead2", 40, 7.5, 0.4, 0, 8.6, -9.7);
  box(scene, "#2a9d8f", 40, 4.9, 0.4, 0, 2.45, -9.7, 0.55);
  box(scene, "#e76f51", 40, 0.35, 0.45, 0, 4.95, -9.68);                          // friso laranja
  for (let i = 0; i < 20; i++) box(scene, "#248a7e", 0.08, 4.9, 0.42, -19 + i * 2, 2.45, -9.68, 0.55);
  // paredes laterais parciais
  box(scene, "#f3e2c4", 0.4, 12.5, 20, -13.5, 6.2, -1);
  box(scene, "#f3e2c4", 0.4, 12.5, 20, 13.5, 6.2, -1);

  // ---- balcao (x -7..3, z=-6,2) com frente de madeira e tampo claro
  box(scene, "#8a5a2b", 10.5, 2.5, 1.9, -2, 1.25, -6.2);
  box(scene, "#a9743a", 10.5, 0.5, 1.95, -2, 0.55, -6.2);
  for (let i = 0; i < 7; i++) box(scene, "#754c22", 0.14, 2.3, 0.1, -6.6 + i * 1.55, 1.3, -5.22);
  box(scene, "#f8fafc", 11.1, 0.24, 2.3, -2, 2.62, -6.2, 0.4);                    // tampo
  // vitrine de vidro sobre o balcao (x -4,6..0,6): prateleiras com lanchinhos
  const glass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.3, 1.7),
    new THREE.MeshStandardMaterial({ color: "#bfe8f5", transparent: true, opacity: 0.22, roughness: 0.15 }));
  glass.position.set(-2, 3.9, -6.35); scene.add(glass);
  box(scene, "#0f766e", 5.6, 0.18, 1.9, -2, 5.12, -6.35, 0.5);                    // topo da vitrine
  box(scene, "#0f766e", 5.6, 0.16, 1.9, -2, 2.82, -6.35, 0.5);
  for (const dx of [-4.72, 0.72]) box(scene, "#0f766e", 0.16, 2.3, 1.9, dx, 3.97, -6.35, 0.5);
  box(scene, "#e2e8f0", 5.2, 0.1, 1.6, -2, 3.85, -6.35, 0.4);                     // prateleira do meio
  // v2: spot i=1 (x=-2,65) fica livre nas duas prateleiras p/ o sanduiche
  // personagem + plaquinha, sem interpenetrar os lanchinhos do cenario
  for (let i = 0; i < 4; i++) if (i !== 1) lanchinho(scene, -4.0 + i * 1.35, 3.25, -6.3, DOCES[i]);
  for (let i = 0; i < 4; i++) if (i !== 1) lanchinho(scene, -4.0 + i * 1.35, 4.28, -6.3, DOCES[(i + 4) % 8], 0.9);
  // bandejas e copos no tampo, fora da vitrine
  box(scene, "#cbd5e1", 1.7, 0.1, 1.15, 2.1, 2.8, -6.1, 0.4);
  lanchinho(scene, 2.1, 3.05, -6.1, "#facc15", 0.95);
  for (let i = 0; i < 3; i++) cyl(scene, DOCES[i + 1], 0.2, 0.55, -6.3 + i * 0.55, 3.02, -6.0, 0.4);

  // placa da cantina sobre o balcao (icone de sanduiche em pixel)
  box(scene, "#17233f", 7.6, 1.7, 0.22, -2, 8.35, -9.35);
  box(scene, "#facc15", 7.6, 0.18, 0.24, -2, 9.28, -9.35);
  lanchinho(scene, -4.9, 8.25, -9.15, "#facc15", 1.25);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++)                        // "letras" da placa
    box(scene, "#ffffff", 0.5, 0.62, 0.1, -3.4 + i * 0.78, 8.62 - r * 0.85, -9.2);

  // placa de precos (quadro escuro com linhas coloridas) a direita
  box(scene, "#1c1917", 3.6, 4.4, 0.2, 8.6, 6.9, -9.4);
  box(scene, "#a9743a", 3.9, 0.25, 0.24, 8.6, 9.22, -9.4);
  for (let r = 0; r < 5; r++) {
    box(scene, DOCES[r], 1.9, 0.34, 0.1, 8.0, 8.5 - r * 0.78, -9.26);
    box(scene, "#facc15", 0.75, 0.34, 0.1, 9.75, 8.5 - r * 0.78, -9.26);
  }

  // prateleira de potes e garrafas atras do balcao
  box(scene, "#8a5a2b", 9, 0.18, 0.9, -2, 6.6, -9.15);
  for (let i = 0; i < 9; i++) {
    cyl(scene, DOCES[i % 8], 0.32, 0.85 + (i % 3) * 0.22, -5.9 + i * 0.98, 7.15 + (i % 3) * 0.11, -9.15, 0.35);
    cyl(scene, "#f8fafc", 0.34, 0.14, -5.9 + i * 0.98, 7.62 + (i % 3) * 0.22, -9.15, 0.4);
  }
  // relogio de parede
  cyl(scene, "#f8fafc", 0.95, 0.16, -9.6, 8.6, -9.4, 0.4, Math.PI / 2);
  cyl(scene, "#dc2626", 1.02, 0.1, -9.6, 8.6, -9.46, 0.4, Math.PI / 2);
  box(scene, "#1c1917", 0.12, 0.7, 0.08, -9.6, 8.85, -9.28);
  box(scene, "#1c1917", 0.55, 0.12, 0.08, -9.38, 8.6, -9.28);

  // ---- geladeira alta a direita (x=5,6), porta fechada ou aberta com sucos
  box(scene, "#e8f4f2", 2.7, 6.4, 2.1, 5.6, 3.2, -7.6, 0.35);
  box(scene, "#2a9d8f", 2.7, 0.5, 2.12, 5.6, 6.15, -7.6, 0.4);
  if (p.fridgeOpen) {
    box(scene, "#d7ecea", 2.3, 5.6, 0.14, 5.6, 3.1, -6.62, 0.3);                 // interior claro
    for (let s = 0; s < 3; s++) {
      box(scene, "#ffffff", 2.2, 0.1, 0.7, 5.6, 1.5 + s * 1.7, -6.95, 0.3);       // prateleira
      for (let i = 0; i < 3; i++) {                                              // caixinhas de suco
        box(scene, DOCES[(s * 3 + i) % 8], 0.52, 0.85, 0.52, 4.95 + i * 0.68, 1.98 + s * 1.7, -6.95);
        box(scene, "#ffffff", 0.54, 0.2, 0.54, 4.95 + i * 0.68, 2.28 + s * 1.7, -6.95);
      }
    }
    box(scene, "#cfe6e3", 0.16, 5.9, 2.0, 7.35, 3.15, -6.15, 0.35, 0, 0.5);       // porta aberta
    box(scene, "#94a3b8", 0.12, 1.6, 0.12, 7.05, 3.6, -5.35, 0.4);                // puxador
  } else {
    box(scene, "#d7ecea", 2.35, 5.7, 0.14, 5.6, 3.05, -6.52, 0.3);                // porta
    box(scene, "#94a3b8", 0.14, 1.9, 0.14, 6.55, 3.7, -6.38, 0.4);                // puxador
    box(scene, "#facc15", 0.7, 0.9, 0.06, 5.1, 4.9, -6.43);                       // ima/adesivo
    ball(scene, "#dc2626", 0.17, 6.0, 5.35, -6.42);
    ball(scene, "#38bdf8", 0.17, 5.65, 4.35, -6.42);
  }

  // ---- pia a esquerda (x=-8,6): gabinete, cuba, torneira, pratos, espuma
  box(scene, "#0f766e", 3.4, 2.3, 2.0, -8.6, 1.15, -6.6);
  box(scene, "#f8fafc", 3.7, 0.22, 2.25, -8.6, 2.42, -6.6, 0.4);
  box(scene, "#94a3b8", 2.2, 0.5, 1.5, -8.6, 2.35, -6.55, 0.3);                   // cuba
  box(scene, "#bae6fd", 2.0, 0.14, 1.3, -8.6, 2.58, -6.55, 0.2);                  // agua
  cyl(scene, "#cbd5e1", 0.11, 1.15, -8.6, 3.1, -7.35, 0.3);                       // torneira sobe
  cyl(scene, "#cbd5e1", 0.11, 0.85, -8.6, 3.62, -6.98, 0.3, Math.PI / 2);         // bico
  for (let i = 0; i < 6; i++) ball(scene, "#ffffff", 0.24 + (i % 3) * 0.07, -9.3 + (i % 3) * 0.65, 2.72, -6.75 + Math.floor(i / 3) * 0.5, 0.7);
  for (let i = 0; i < 4; i++) cyl(scene, "#f8fafc", 0.55, 0.09, -10.6, 2.62 + i * 0.13, -6.5, 0.35); // pratos
  box(scene, "#facc15", 0.75, 0.3, 0.5, -7.1, 2.68, -6.1);                        // esponja reserva

  // fogao atras do balcao, a direita da vitrine (para cozinhar o sanduiche novo)
  box(scene, "#44403c", 2.6, 2.3, 1.9, 1.9, 1.15, -8.3, 0.5);
  box(scene, "#1c1917", 2.7, 0.18, 2.0, 1.9, 2.4, -8.3, 0.4);
  for (const [dx, dz] of [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]] as const)
    cyl(scene, "#292524", 0.42, 0.1, 1.9 + dx, 2.54, -8.3 + dz, 0.4);
  cyl(scene, "#dc2626", 0.16, 0.16, 1.25, 2.05, -7.32, 0.4, Math.PI / 2);         // botoes
  cyl(scene, "#dc2626", 0.16, 0.16, 1.9, 2.05, -7.32, 0.4, Math.PI / 2);
  cyl(scene, "#94a3b8", 0.16, 0.16, 2.55, 2.05, -7.32, 0.4, Math.PI / 2);

  // lixeira ao lado do balcao (intocada no favor de nao jogar fora)
  cyl(scene, "#64748b", 0.85, 1.9, 4.1, 0.95, -4.9, 0.5);
  cyl(scene, "#475569", 0.92, 0.18, 4.1, 1.98, -4.9, 0.5);
  box(scene, "#f8fafc", 0.5, 0.4, 0.5, 4.35, 2.2, -4.9, 0.9, 0.4);                 // papel amassado

  // mesas laterais (fora do centro da acao)
  mesa(scene, -7.6, -1.6); mesa(scene, 7.8, -1.8); mesa(scene, -10.5, -4.2); mesa(scene, 10.8, -4.4);

  // luminarias pendentes quentes
  for (const lx of [-6, 0, 6]) {
    cyl(scene, "#57534e", 0.05, 2.6, lx, 10.6, -4.5, 0.6);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.05, 0.95, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: "#e76f51", roughness: 0.6, side: THREE.DoubleSide }));
    shade.position.set(lx, 9.0, -4.5); shade.castShadow = true; scene.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10),
      new THREE.MeshStandardMaterial({ color: "#ffe9b0", emissive: new THREE.Color("#ffca6a"), emissiveIntensity: 1.4 }));
    bulb.position.set(lx, 8.62, -4.5); scene.add(bulb);
  }
  // janela com luz do dia na parede esquerda
  box(scene, "#bfe8f5", 0.18, 4.6, 5.4, -13.25, 7.6, -3.5, 0.2);
  box(scene, "#f8fafc", 0.22, 4.9, 0.3, -13.25, 7.6, -6.3);
  box(scene, "#f8fafc", 0.22, 4.9, 0.3, -13.25, 7.6, -0.7);
  box(scene, "#f8fafc", 0.22, 0.3, 5.9, -13.25, 10.05, -3.5);
  box(scene, "#f8fafc", 0.22, 0.3, 5.9, -13.25, 5.15, -3.5);
};
