// Hair and hats: separate faceted low-poly meshes sitting on the head (head: radius 0.6, height 1.2, origin at the chin).
import * as THREE from "three";

export type HairStyle = "sidePart" | "bob" | "long" | "ponytail" | "tufts" | "bun" | "curly" | "spikyTop" | "ticoAnime" | "bald" | "beanie" | "rainHat" | "capBackwards";

const cap = (r: number, h: number, seg = 9) => {
  // faceted dome covering the top of the head
  const g = new THREE.SphereGeometry(r, seg, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  g.scale(1, h / r, 1);
  return g;
};
const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], rot: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s);
  m.castShadow = true;
  grp.add(m);
  return m;
};

export const buildHair = (style: HairStyle, color: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, flatShading: true });
  const R = 0.66;
  const spike = new THREE.ConeGeometry(0.16, 0.42, 4);
  const box = new THREE.BoxGeometry(1, 1, 1);
  switch (style) {
    case "sidePart": { // H01: smooth swept cap sitting low on the forehead, lower on one side, short pointed sideburns
      const smooth = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
      // hairline: high over the forehead (tilted back), lower at the back; tilted sideways so one side sits lower
      const dome = new THREE.SphereGeometry(0.71, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
      add(grp, dome, smooth, [0, 0.8, -0.05], [-0.3, 0, -0.14], [1, 0.86, 1.03]);
      add(grp, new THREE.SphereGeometry(0.3, 10, 6), smooth, [0.22, 1.0, 0.34], [0, 0, -0.3], [1.25, 0.5, 1]); // the swept fringe bulge
      for (const sx of [-1, 1]) add(grp, spike, smooth, [sx * 0.59, 0.72, 0.1], [Math.PI, 0, 0], [0.3, 0.6, 0.8]);
      break;
    }
    case "bob": // H02: shoulder-length straight bob with a straight fringe
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.42, -0.34], [0, 0, 0], [1.34, 1.05, 0.66]);
      for (const sx of [-1, 1]) add(grp, box, mat, [sx * 0.6, 0.45, 0], [0, 0, 0], [0.16, 1.0, 0.9]);
      add(grp, box, mat, [0, 0.98, 0.52], [0, 0, 0], [1.1, 0.2, 0.16]);
      break;
    case "long": // H03: long layered hair, one thick lock in front of the shoulder
      add(grp, cap(R + 0.04, 0.48), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.1, -0.4], [0.08, 0, 0], [1.4, 1.9, 0.6]);
      add(grp, box, mat, [0.62, 0.0, 0.2], [0, 0, 0.08], [0.34, 1.8, 0.4]);
      add(grp, box, mat, [-0.62, 0.45, 0.05], [0, 0, 0], [0.18, 1.0, 0.8]);
      add(grp, spike, mat, [0.2, 0.98, 0.5], [1.75, 0, 0.9], [1.1, 1.1, 0.6]);
      break;
    case "ponytail": // H04
      add(grp, cap(R + 0.02, 0.46), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.65, -0.3], [0, 0, 0], [1.3, 0.6, 0.7]);
      add(grp, box, mat, [0.5, -0.1, -0.2], [0, 0, 0.12], [0.36, 1.7, 0.36]);
      break;
    case "tufts": // H05
      add(grp, cap(R, 0.36), mat, [0, 0.92, 0]);
      for (let i = 0; i < 6; i++) add(grp, spike, mat, [Math.cos(i * 1.05) * 0.36, 1.2, Math.sin(i * 1.05) * 0.36], [Math.sin(i) * 0.5, 0, Math.cos(i * 2) * 0.5], [0.8, 0.7, 0.8]);
      break;
    case "bun": // H06
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, new THREE.IcosahedronGeometry(0.26, 0), mat, [0, 1.42, -0.1]);
      break;
    case "curly": // H07
      for (let i = 0; i < 9; i++) add(grp, new THREE.IcosahedronGeometry(0.3, 0), mat, [Math.cos(i * 0.7) * 0.42 * (i < 8 ? 1 : 0), 0.95 + (i % 3) * 0.13, Math.sin(i * 0.7) * 0.42 * (i < 8 ? 1 : 0) - 0.05]);
      break;
    case "spikyTop": // H08
      add(grp, cap(R, 0.3), mat, [0, 0.92, 0]);
      for (let i = 0; i < 7; i++) add(grp, spike, mat, [Math.cos(i * 0.9) * 0.3, 1.32, Math.sin(i * 0.9) * 0.3], [0, i, 0], [0.9, 1.3, 0.9]);
      break;
    case "ticoAnime": { // Tico (folha oficial): red anime locks in layered blocky strands over a black undercut curto.
      // Sized for the cubic head after the 1.22/1.14/1.22 hair scale in build.ts:
      // fringe tips land above the brows, forehead stays clean, black shows at sides/back below the red.
      const dark = new THREE.MeshStandardMaterial({ color: "#17130f", roughness: 0.85, flatShading: true });
      const deep = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).offsetHSL(0, 0.03, -0.1), roughness: 0.8, flatShading: true });
      const lite = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).offsetHSL(0.005, 0.02, 0.09), roughness: 0.45, flatShading: true });
      // black undercut curto: side + back panels hugging the cube, below the red mass
      for (const sx of [-1, 1]) add(grp, box, dark, [sx * 0.585, 0.72, -0.06], [0, 0, sx * 0.04], [0.16, 0.38, 1.02]);
      add(grp, box, dark, [0, 0.7, -0.56], [0.04, 0, 0], [1.1, 0.42, 0.16]);
      // red base mass seated ON the cubic head (top y~1.11 local): stepped, front band above the brows
      add(grp, box, deep, [0, 1.08, -0.08], [-0.08, 0, 0], [1.14, 0.3, 1.02]); // topo sem massa: base fina, volume nas mechas
      add(grp, box, mat, [0, 1.22, -0.16], [-0.14, 0, 0.03], [1.04, 0.24, 0.88]);
      add(grp, box, mat, [0, 1.04, 0.47], [0.1, 0, 0], [1.16, 0.36, 0.24]); // front band, protrudes past face plane
      // top locks: flattened tapered strands sweeping forward from the crown, tips pointing down-forward
      const lock = (m: THREE.Material, p: [number, number, number], rot: [number, number, number], w: number, len: number) => {
        add(grp, box, m, p, rot, [w, 0.3, len]);
        const tip: [number, number, number] = [p[0] + Math.sin(rot[1]) * len * 0.55, p[1] - Math.sin(rot[0]) * len * 0.55 - 0.05, p[2] + Math.cos(rot[1]) * Math.cos(rot[0]) * len * 0.55];
        add(grp, spike, m, tip, [Math.PI / 2 + rot[0], rot[1], 0], [w * 2.4, len * 0.85, 0.55]);
      };
      const crown: [number, number, number, number][] = [ // x, z, yaw, len
        [-0.42, -0.34, -0.5, 0.62], [-0.2, -0.42, -0.22, 0.7], [0.02, -0.44, 0.02, 0.74], [0.24, -0.4, 0.26, 0.68], [0.44, -0.3, 0.52, 0.58],
        [-0.46, -0.02, -0.72, 0.54], [-0.24, -0.1, -0.3, 0.64], [0.0, -0.12, 0.0, 0.68], [0.24, -0.1, 0.32, 0.62], [0.46, 0.0, 0.74, 0.52],
      ];
      crown.forEach(([x, z, yaw, len], i) => lock(i % 3 === 1 ? lite : i % 3 === 2 ? deep : mat, [x, 1.4 - Math.abs(x) * 0.14 + ((i * 7) % 3) * 0.06, z], [0.42, yaw, x * 0.4], 0.25, len));
      // segunda camada de mechas finas com brilho (volume folha, sem massa/capacete)
      crown.forEach(([x, z, yaw, len], i) => lock(lite, [x * 0.82, 1.52 - Math.abs(x) * 0.1 + ((i * 5) % 3) * 0.05, z - 0.08], [0.5, yaw * 0.9, x * 0.35], 0.15, len * 0.8));
      // fringe: separate pointed locks across the front, varied lengths, tips above the brows
      const fringe: [number, number, number][] = [ // x, length, tiltZ
        [-0.5, 0.34, 0.3], [-0.34, 0.46, 0.16], [-0.17, 0.4, 0.05], [0.0, 0.5, -0.04], [0.17, 0.42, -0.1], [0.34, 0.48, -0.2], [0.5, 0.36, -0.32],
      ];
      fringe.forEach(([x, len, tz], i) => {
        add(grp, box, i % 2 ? deep : mat, [x, 1.2 - len / 2, 0.57], [0.18, x * 0.25, tz], [0.22, len, 0.18]);
        add(grp, spike, i % 2 ? deep : mat, [x + tz * 0.18, 1.18 - len, 0.59], [Math.PI, 0, tz], [0.62, len * 0.9, 0.5]);
      });
      // side locks over the undercut, and back locks falling over the black nape
      for (const sx of [-1, 1]) {
        add(grp, box, mat, [sx * 0.6, 0.98, 0.34], [0.1, 0, sx * 0.14], [0.18, 0.54, 0.32]);
        add(grp, spike, mat, [sx * 0.62, 0.68, 0.36], [Math.PI, 0, sx * 0.14], [0.5, 0.8, 0.9]);
        add(grp, box, deep, [sx * 0.58, 1.02, -0.3], [-0.06, 0, sx * 0.1], [0.16, 0.52, 0.44]);
      }
      [-0.36, -0.12, 0.12, 0.36].forEach((x, i) => {
        add(grp, box, i % 2 ? mat : deep, [x, 1.02, -0.58], [-0.14, 0, x * 0.2], [0.26, 0.54, 0.15]);
        add(grp, spike, i % 2 ? mat : deep, [x, 0.72, -0.6], [Math.PI, 0, x * 0.2], [0.75, 0.9, 0.5]);
      });
      break;
    }
    case "rainHat": // a domed hat with a wide brim, lower at the back
      mat.flatShading = false;
      add(grp, cap(R + 0.04, 0.6, 20), mat, [0, 0.8, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.42, R + 0.5, 0.09, 24), mat, [0, 0.82, -0.06], [-0.12, 0, 0]);
      break;
    case "capBackwards": { // Teco v3: boxy royal-blue cap worn backwards (brim at the back, black opening + strap at the front)
      mat.flatShading = false;
      const dark = new THREE.MeshStandardMaterial({ color: "#14161c", roughness: 0.8 });
      add(grp, box, mat, [0, 1.14, -0.02], [0, 0, 0], [1.58, 0.5, 1.58]); // crown block over the cubic head
      add(grp, box, mat, [0, 0.94, 0.72], [0, 0, 0], [1.58, 0.15, 0.14]); // front band above the forehead
      add(grp, box, dark, [0, 1.1, 0.8], [0, 0, 0], [0.7, 0.3, 0.06]); // black opening of the backwards cap
      add(grp, box, mat, [0, 0.96, 0.82], [0, 0, 0], [0.74, 0.1, 0.05]); // adjustment strap
      add(grp, box, mat, [0, 0.92, -1.02], [0.32, 0, 0], [0.98, 0.07, 0.72]); // brim pointing backwards
      for (const sx of [-1, 1]) add(grp, box, dark, [sx * 0.74, 0.66, -0.12], [0, 0, 0], [0.1, 0.44, 0.62]); // black hair at the sides
      break;
    }
    case "beanie": // H11
      mat.flatShading = false;
      add(grp, cap(R + 0.03, 0.62, 20), mat, [0, 0.78, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.2, 20), mat, [0, 0.82, 0]);
      break;
  }
  return grp;
};
