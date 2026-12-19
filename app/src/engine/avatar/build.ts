// The blocky avatar: six rigid parts, measured on the reference (reconstruction report B, section 1).
// Units are studs. Feet at y = 0, facing +Z. "L" = the left of the character = +X.
//   legs 1x2x1 (y 0..2), torso 2x2x1 (y 2..4), arms 1x2x1 hanging from the torso top corners,
//   head = rounded cylinder r 0.6, 1.2 tall, sitting on the torso with no neck. Box edges are hard (no bevel).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { CharacterDef } from "../../schema/cast";
import type { Pose } from "../anim/clips";
import { faceKey, type FaceOpts } from "./faces";
import { buildHair } from "./hair";
import { armSide, headFrontTexture, headTexture, legSide, torsoFront, torsoSide } from "./outfits";

const HEAD_PROFILE: [number, number][] = [[0, 0], [0.36, 0], [0.52, 0.06], [0.59, 0.18], [0.6, 0.3], [0.6, 0.92], [0.57, 1.06], [0.48, 1.16], [0.32, 1.2], [0, 1.2]];
let HEAD: THREE.BufferGeometry | null = null;
export const headGeometry = () => {
  if (HEAD) return HEAD;
  // phiStart = -PI puts u = 0.5 at the front (+Z); v is remapped to be linear in height
  HEAD = new THREE.LatheGeometry(HEAD_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 40, -Math.PI, Math.PI * 2);
  const pos = HEAD.getAttribute("position"), uv = HEAD.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.2);
  HEAD.computeVertexNormals();
  return HEAD;
};
const LIMB = new THREE.BoxGeometry(1, 2, 1);
const LEG = new THREE.BoxGeometry(0.975, 2, 1); // the two legs touch; a hairline gap reads as the seam
const TORSO = new THREE.BoxGeometry(2, 2, 1);
const ROUGH = 0.58; // biblioteca: render polido tipo brinquedo, brilho suave (meta 10x 19/12)
// take-10s V3 (finish:"bevel", opt-in): toy-like rounded blocks instead of hard boxes.
// Classic finish never touches this, so existing videos render byte-identical geometry.
const RBOX = new Map<string, RoundedBoxGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.09) => {
  const k = w + "x" + h + "x" + d + "x" + r;
  let g = RBOX.get(k);
  if (!g) RBOX.set(k, (g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))));
  return g;
};
const shade = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: ROUGH, metalness: 0, ...o });
const d2r = Math.PI / 180;

export class Avatar {
  readonly root = new THREE.Group(); // place and yaw this
  private lean = new THREE.Group(); // torsoPitch + rootY
  private head = new THREE.Group();
  private shoulder: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private hip: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private headMat: THREE.MeshStandardMaterial; // round head: wrapped texture; cubic head: front-face material
  private expression = "";

  constructor(readonly def: CharacterDef, expression?: string) {
    const { skin, outfit } = def;
    this.root.add(this.lean);
    const shadow = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };

    const bevel = def.finish === "bevel";
    if (bevel) {
      // rounded torso + printed front as a decal plane + simple 3D clothing layers
      const t = outfit.torso, darker = shade(t.color, 0.72);
      const trim = (t.kind === "varsity" || t.kind === "coat") && t.trim ? t.trim : darker;
      const torso = shadow(new THREE.Mesh(rbox(2, 2, 1, 0.16), mat({ color: t.color })));
      torso.position.y = 3;
      this.lean.add(torso);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.84), mat({ map: torsoFront(t) }));
      front.position.set(0, 3, 0.505);
      this.lean.add(front);
      const layer = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number) => {
        const m = shadow(new THREE.Mesh(geo, mat({ color }))); m.position.set(x, y, z); this.lean.add(m); return m;
      };
      layer(rbox(1.15, 0.24, 0.82, 0.08), darker, 0, 3.95, 0.06);            // collar
      layer(rbox(2.05, 0.26, 1.05, 0.08), darker, 0, 2.15, 0);               // hem band
      if (t.kind === "varsity") layer(rbox(2.05, 0.18, 1.05, 0.07), trim, 0, 3.6, 0); // chest stripe
      if (t.kind === "coat") {                                               // belt + buckle
        layer(rbox(2.06, 0.3, 1.06, 0.08), "#2b2118", 0, 2.84, 0);
        layer(rbox(0.34, 0.24, 0.1, 0.04), trim, 0, 2.84, 0.54);
      }
      if (t.kind === "hoodie") { // Tico: capuz atras do pescoco + cordoes 3D + bolso canguru largo
        layer(rbox(1.25, 0.62, 0.42, 0.14), darker, 0, 3.92, -0.52);          // capuz caido nas costas
        layer(rbox(1.3, 0.22, 0.3, 0.08), darker, 0, 4.08, -0.28);           // borda do capuz atras da cabeca
        for (const sx of [-1, 1]) {
          const cord = layer(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 8), "#fff7d6", sx * 0.24, 3.62, 0.56);
          cord.rotation.z = sx * 0.06;
          layer(new THREE.SphereGeometry(0.07, 10, 8), darker, sx * 0.26, 3.3, 0.56); // ponteira
        }
        layer(rbox(1.15, 0.52, 0.12, 0.05), darker, 0, 2.42, 0.52);           // bolso canguru
        layer(rbox(0.92, 0.34, 0.13, 0.05), t.color, 0, 2.42, 0.53);
        for (const sx of [-1, 1]) { // aberturas inclinadas do bolso + costura
          const op = layer(rbox(0.1, 0.5, 0.06, 0.02), darker, sx * 0.55, 2.5, 0.58); op.rotation.z = sx * 0.5;
          const st = layer(rbox(0.035, 0.46, 0.03, 0.01), "#fff7d6", sx * 0.47, 2.5, 0.6); st.rotation.z = sx * 0.5;
        }
        layer(rbox(1.5, 0.34, 0.34, 0.1), darker, 0, 4.02, -0.18);            // gola/capuz visivel de frente
        for (const sx of [-1, 1]) layer(rbox(0.34, 0.5, 0.3, 0.08), darker, sx * 0.62, 3.9, -0.05); // laterais do capuz
        for (let i = -4; i <= 4; i++) layer(rbox(0.05, 0.2, 0.03, 0.01), darker, i * 0.22, 2.15, 0.54); // rib da barra
      } else {
        const px = def.accessories?.backpack ? 0 : -0.56;                    // pocket (centre if straps cover the sides)
        layer(rbox(0.56, 0.48, 0.1, 0.05), darker, px, t.kind === "coat" ? 2.42 : 2.62, 0.52);
        layer(rbox(0.62, 0.15, 0.12, 0.05), trim, px, (t.kind === "coat" ? 2.42 : 2.62) + 0.28, 0.53); // pocket flap
        if (!def.accessories?.backpack)                                      // buttons down the front
          for (const y of [3.55, 3.18, 2.81]) layer(new THREE.SphereGeometry(0.078, 10, 8), trim, 0.27, y, 0.53);
      }
    } else {
      // torso material order: +x, -x, +y, -y, +z (front), -z
      const side = mat({ map: torsoSide(outfit.torso) }), top = mat({ color: outfit.torso.color });
      const torso = shadow(new THREE.Mesh(TORSO, [side, side, top, top, mat({ map: torsoFront(outfit.torso) }), side]));
      torso.position.y = 3;
      this.lean.add(torso);
    }

    const armM = mat({ map: armSide(outfit, skin) }), armTop = mat({ color: outfit.sleeves?.color ?? outfit.torso.color }), hand = mat({ color: skin });
    const legM = mat({ map: legSide(outfit, skin) }), legTop = mat({ color: outfit.legs.color }), sole = mat({ color: outfit.legs.sole ?? outfit.legs.shoes ?? "#0c0a0e" });
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      // shoulder pivot at the top corner of the torso; the arm box hangs outside it
      this.shoulder[s].position.set(sx * 1, 4, 0);
      this.shoulder[s].rotation.order = "ZXY";
      this.hip[s].position.set(sx * 0.5, 2, 0);
      if (bevel) {
        // segmented rounded arm: sleeve, cuff band, forearm, C-shaped hand (torus arc, gap facing the body)
        const sl = outfit.sleeves?.length ?? 1, sleeveC = outfit.sleeves?.color ?? outfit.torso.color;
        const seg = (parent: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z = 0) => {
          const mm = shadow(new THREE.Mesh(geo, m)); mm.position.set(x, y, z); parent.add(mm); return mm;
        };
        seg(this.shoulder[s], rbox(1, 2 * sl + 0.12, 1, 0.14), mat({ color: sleeveC }), sx * 0.5, -sl);
        seg(this.shoulder[s], rbox(1.04, 0.2, 1.04, 0.07), mat({ color: outfit.sleeves?.cuff ?? shade(sleeveC, 0.72) }), sx * 0.5, -2 * sl - 0.02);
        const fore = Math.max(0.25, 1.86 - 2 * sl);
        seg(this.shoulder[s], rbox(0.92, fore + 0.15, 0.92, 0.14), hand, sx * 0.5, -2 * sl - fore / 2);
        // square block hand (Rafael 2026-12-12, reference style): simple cube
        // the same width as the forearm, no C-grip torus
        seg(this.shoulder[s], rbox(0.92, 0.55, 0.92, 0.08), hand, sx * 0.5, -2.02);
        // segmented rounded leg: pants/shorts, skin, chunky shoe with toe + sole
        const ll = outfit.legs.length ?? 1;
        seg(this.hip[s], rbox(0.92, 2 * ll + 0.12, 1, 0.14), mat({ color: outfit.legs.color }), 0, -ll); // costura entre pernas legivel
        const shin = Math.max(0.2, 1.7 - 2 * ll);
        if (ll < 0.85) seg(this.hip[s], rbox(0.9, shin + 0.15, 0.9, 0.11), hand, 0, -2 * ll - shin / 2);
        seg(this.hip[s], rbox(0.94, 0.34, 1.14, 0.1), mat({ color: outfit.legs.shoes ?? "#0c0a0e" }), 0, -1.83, 0.07);
        seg(this.hip[s], rbox(1.0, 0.13, 1.16, 0.05), sole, 0, -1.97, 0.07);
        seg(this.hip[s], rbox(0.96, 0.1, 0.34, 0.04), mat({ color: "#ffffff" }), 0, -1.9, 0.48); // biqueira branca folha
        seg(this.hip[s], rbox(0.98, 0.07, 0.5, 0.02), mat({ color: "#ffffff" }), 0, -1.78, 0.1);  // faixa lateral tenis
      } else {
        const arm = shadow(new THREE.Mesh(LIMB, [armM, armM, armTop, hand, armM, armM]));
        arm.position.set(sx * 0.5, -1, 0);
        this.shoulder[s].add(arm);
        const leg = shadow(new THREE.Mesh(LEG, [legM, legM, legTop, sole, legM, legM]));
        leg.position.y = -1;
        this.hip[s].add(leg);
      }
      this.lean.add(this.shoulder[s]);
      this.lean.add(this.hip[s]);
    }

    // backpack accessory (Teco v3): purple 3D pack on the back + straps over the shoulders/front
    if (def.accessories?.backpack) {
      const pack = mat({ color: def.accessories.backpack });
      const darker = mat({ color: new THREE.Color(def.accessories.backpack).multiplyScalar(0.72) });
      const addBox = (m: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number) => {
        const b = shadow(new THREE.Mesh(bevel ? rbox(sx, sy, sz, 0.09) : new THREE.BoxGeometry(sx, sy, sz), m)); b.position.set(x, y, z); this.lean.add(b); return b;
      };
      addBox(pack, 1.5, 1.7, 0.55, 0, 3.0, -0.78); // main body behind the torso
      addBox(darker, 0.95, 0.85, 0.2, 0, 2.72, -1.14); // front pocket (seen from behind)
      addBox(darker, 0.5, 0.14, 0.14, 0, 3.95, -0.78); // top handle
      for (const sx of [-1, 1]) {
        addBox(pack, 0.3, 1.85, 0.07, sx * 0.58, 3.02, 0.54); // strap down the chest
        addBox(pack, 0.3, 0.07, 1.05, sx * 0.58, 4.03, 0); // strap over the shoulder
      }
    }

    this.head.position.set(0, 3.96, 0);
    this.headMat = mat({ roughness: 0.5 });
    if (def.headShape === "cubic") {
      // Teco v3: cubic block head, face decal flat on the front (+z) face, skin on every other face
      const skinM = mat({ color: skin, roughness: 0.5 });
      if (bevel) {
        // rounded cube head; face decal on a plane just off the flat of the front
        const cube = shadow(new THREE.Mesh(rbox(1.42, 1.32, 1.32, 0.14), skinM));
        cube.position.y = 0.66;
        this.head.add(cube);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), this.headMat);
        face.position.set(0, 0.66, 0.665);
        this.head.add(face);
      } else {
        const cube = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.32, 1.32),
          [skinM, skinM, skinM, skinM, this.headMat, skinM]));
        cube.position.y = 0.66;
        this.head.add(cube);
      }
      for (const sx of [-1, 1]) { // small block ears, as on the v3 sheet
        const ear = shadow(new THREE.Mesh(bevel ? rbox(0.16, 0.34, 0.3, 0.06) : new THREE.BoxGeometry(0.16, 0.34, 0.3), skinM));
        ear.position.set(sx * 0.78, 0.55, 0);
        this.head.add(ear);
      }
    } else {
      this.head.add(shadow(new THREE.Mesh(headGeometry(), this.headMat)));
    }
    const hair = buildHair(def.hair.style, def.hair.color);
    if (bevel && def.headShape === "cubic" && def.hair.style !== "capBackwards") {
      // hair styles were sized for the round head (r 0.6) and sink inside the 1.42-wide cube;
      // scale them out so bun/spikes read on the unified cubic head (cap is already cube-sized)
      hair.scale.set(1.22, 1.14, 1.22);
      hair.position.y = 0.06;
    }
    this.head.add(hair);
    this.lean.add(this.head);
    this.setExpression(expression ?? def.expression ?? "neutralTalk");
  }

  /** hide everything but the head (used by the expression sheet) */
  showOnlyHead() {
    for (const c of this.lean.children) c.visible = c === this.head;
  }

  /** swap the whole face decal (instant, as in the reference) */
  setExpression(name: string, opts?: FaceOpts) {
    const key = faceKey(name, opts);
    if (key === this.expression) return;
    this.expression = key;
    this.headMat.map = this.def.headShape === "cubic"
      ? headFrontTexture(this.def.skin, name, opts)
      : headTexture(this.def.skin, name, opts);
    this.headMat.needsUpdate = true;
  }

  /** apply a pose (degrees). Missing channels are 0 = rest. */
  setPose(p: Pose) {
    const v = (k: string) => p[k] ?? 0;
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      const pitch = v(`${s}.shoulderPitch`), roll = v(`${s}.shoulderRoll`);
      // roll always opens the arm outward, whether it hangs down or points up
      this.shoulder[s].rotation.set(-pitch * d2r, 0, sx * roll * d2r * (Math.cos(pitch * d2r) >= 0 ? 1 : -1));
      this.hip[s].rotation.set(-v(`${s}.hipPitch`) * d2r, 0, 0);
    }
    this.head.rotation.set(v("headPitch") * d2r, v("headYaw") * d2r, v("headRoll") * d2r, "YXZ");
    this.lean.rotation.x = v("torsoPitch") * d2r;
    this.lean.position.y = v("rootY");
  }

  /** attachment point at the end of an arm (for held props and hand VFX) */
  handAnchor(s: "L" | "R") {
    const a = new THREE.Object3D();
    a.position.set((s === "L" ? 1 : -1) * 0.5, -2, 0);
    this.shoulder[s].add(a);
    return a;
  }
}
