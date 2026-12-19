// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 8, v: 40, ease: "smooth" }, { f: 9, v: 42 }, { f: 15, v: 22, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 9, v: 140, ease: "smooth" }, { f: 26, v: 140 }, { f: 28, v: 0, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 9, v: 72, ease: "smooth" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "smooth" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 8, v: 120, ease: "smooth" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 8, v: 15, ease: "smooth" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 8, v: 135, ease: "smooth" }, { f: 9, v: 145, ease: "smooth" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 9, v: 20, ease: "smooth" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "smooth" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 8, v: 135, ease: "smooth" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 8, v: 20, ease: "smooth" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "smooth" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "smooth" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 125, ease: "smooth" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "smooth" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 9, v: 62, ease: "smooth" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 125 }, { f: 6, v: 145, ease: "sine" }, { f: 12, v: 125, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 145 }, { f: 6, v: 125, ease: "sine" }, { f: 12, v: 145, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 9, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -18 }, { f: 10, v: 18, ease: "sine" }, { f: 20, v: -18, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 18 }, { f: 10, v: -18, ease: "sine" }, { f: 20, v: 18, ease: "sine" }], // sequencial: braco oposto a perna
    "L.hipPitch": [{ f: 0, v: 22 }, { f: 10, v: -22, ease: "sine" }, { f: 20, v: 22, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -22 }, { f: 10, v: 22, ease: "sine" }, { f: 20, v: -22, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 12 }], "L.shoulderPitch": [{ f: 0, v: -25 }, { f: 7, v: 25, ease: "sine" }, { f: 14, v: -25, ease: "sine" }], "R.shoulderPitch": [{ f: 0, v: 25 }, { f: 7, v: -25, ease: "sine" }, { f: 14, v: 25, ease: "sine" }], headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 38 }, { f: 7, v: -38, ease: "sine" }, { f: 14, v: 38, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -38 }, { f: 7, v: 38, ease: "sine" }, { f: 14, v: -38, ease: "sine" }],
  },
});

// Video 03 (regra do Rafael 2026-12-13: movimento como desenho, acao = frase).
clips.add("hug", { // bracos abertos -> abraco apertado, tronco inclinando junto
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 10 }, { f: 9, v: 78, ease: "smooth" }, { f: 16, v: 84, ease: "settle" }]),
    ...both("shoulderRoll", [{ f: 0, v: 55 }, { f: 9, v: 38, ease: "smooth" }, { f: 16, v: 12, ease: "settle" }]),
    torsoPitch: [{ f: 0, v: 0 }, { f: 12, v: 9, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 12, v: 6, ease: "smooth" }],
  },
});
clips.add("sleepy", { // cabeca pescando de sono, ombros caidos
  loop: true, period: 36,
  tracks: {
    headPitch: [{ f: 0, v: 8 }, { f: 14, v: 30, ease: "sine" }, { f: 18, v: 6, ease: "smooth" }, { f: 36, v: 8, ease: "sine" }],
    torsoPitch: [{ f: 0, v: 6 }, { f: 14, v: 13, ease: "sine" }, { f: 36, v: 6, ease: "sine" }],
    ...both("shoulderPitch", [{ f: 0, v: -4 }]),
  },
});
clips.add("yawnStretch", { // espreguica: bracos sobem devagar, cabeca pra tras
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 16, v: 158, ease: "smooth" }, { f: 26, v: 150, ease: "settle" }]),
    ...both("shoulderRoll", [{ f: 0, v: 6 }, { f: 16, v: 34, ease: "smooth" }]),
    headPitch: [{ f: 0, v: 0 }, { f: 16, v: -16, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 16, v: -7, ease: "smooth" }],
  },
});
clips.add("dance", { // danca contida no lugar: balanco lateral + bracos alternados
  loop: true, period: 16,
  tracks: {
    headYaw: [{ f: 0, v: -12 }, { f: 8, v: 12, ease: "sine" }, { f: 16, v: -12, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: 95 }, { f: 8, v: 35, ease: "sine" }, { f: 16, v: 95, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 35 }, { f: 8, v: 95, ease: "sine" }, { f: 16, v: 35, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 28 }]),
    rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.12, ease: "sine" }, { f: 8, v: 0, ease: "sine" }, { f: 12, v: 0.12, ease: "sine" }, { f: 16, v: 0, ease: "sine" }],
  },
});
clips.add("carryHeavy", { // carregando peso: tronco curvado, bracos pra baixo segurando
  loop: true, period: 28,
  tracks: {
    torsoPitch: [{ f: 0, v: 10 }],
    headPitch: [{ f: 0, v: 6 }],
    ...both("shoulderPitch", [{ f: 0, v: 22 }]),
    ...both("shoulderRoll", [{ f: 0, v: 18 }]),
    "L.hipPitch": [{ f: 0, v: 14 }, { f: 14, v: -14, ease: "sine" }, { f: 28, v: 14, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -14 }, { f: 14, v: 14, ease: "sine" }, { f: 28, v: -14, ease: "sine" }],
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};

// Video 03 v2 (correcoes Rafael 2026-12-13: dormir de verdade, pulo legivel, objeto na mao).
clips.add("sitSleep", { // sentado no chao/caixa, pernas pra frente, tronco e cabeca pendendo, bracos abracando o que tem no peito
  loop: true, period: 40,
  tracks: {
    rootY: [{ f: 0, v: -1.0 }],
    ...both("hipPitch", [{ f: 0, v: 84 }]),
    torsoPitch: [{ f: 0, v: 14 }, { f: 20, v: 19, ease: "sine" }, { f: 40, v: 14, ease: "sine" }],
    headPitch: [{ f: 0, v: 24 }, { f: 20, v: 29, ease: "sine" }, { f: 40, v: 24, ease: "sine" }],
    ...both("shoulderPitch", [{ f: 0, v: 52 }]),
    ...both("shoulderRoll", [{ f: 0, v: 16 }]),
  },
});
clips.add("sitUp", { // carretilla: sentado cabeca erguida rosto limpo, maos nas laterais/alcas, pernas frente visiveis
  loop: true, period: 40,
  tracks: {
    rootY: [{ f: 0, v: -1.0 }],
    ...both("hipPitch", [{ f: 0, v: 78 }]),
    torsoPitch: [{ f: 0, v: 2 }, { f: 20, v: 5, ease: "sine" }, { f: 40, v: 2, ease: "sine" }],
    headPitch: [{ f: 0, v: -6 }, { f: 20, v: -3, ease: "sine" }, { f: 40, v: -6, ease: "sine" }],
    ...both("shoulderPitch", [{ f: 0, v: 18 }]),
    ...both("shoulderRoll", [{ f: 0, v: 22 }]),
  },
});
clips.add("leanSleep", { // dormindo debrucado no balcao: tronco bem inclinado, cabeca baixa, bracos pra frente apoiados
  loop: true, period: 40,
  tracks: {
    torsoPitch: [{ f: 0, v: 34 }, { f: 20, v: 38, ease: "sine" }, { f: 40, v: 34, ease: "sine" }],
    headPitch: [{ f: 0, v: 22 }],
    ...both("shoulderPitch", [{ f: 0, v: 68 }]),
    ...both("shoulderRoll", [{ f: 0, v: 14 }]),
  },
});
clips.add("jump", { // pulo de desenho: sobe, pernas encolhem, pousa
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 7, v: 1.5, ease: "smooth" }, { f: 14, v: 0, ease: "smooth" }],
    ...both("hipPitch", [{ f: 0, v: 0 }, { f: 7, v: 55, ease: "smooth" }, { f: 14, v: 0, ease: "smooth" }]),
    ...both("shoulderPitch", [{ f: 0, v: 20 }, { f: 7, v: 130, ease: "smooth" }, { f: 14, v: 20, ease: "smooth" }]),
  },
});
clips.add("dancePan", { // danca segurando a frigideira numa mao (braco direito levantado com o objeto)
  loop: true, period: 16,
  tracks: {
    headYaw: [{ f: 0, v: -12 }, { f: 8, v: 12, ease: "sine" }, { f: 16, v: -12, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 105 }, { f: 8, v: 80, ease: "sine" }, { f: 16, v: 105, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: 35 }, { f: 8, v: 95, ease: "sine" }, { f: 16, v: 35, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 30 }]),
    rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.12, ease: "sine" }, { f: 8, v: 0, ease: "sine" }, { f: 12, v: 0.12, ease: "sine" }, { f: 16, v: 0, ease: "sine" }],
  },
});
clips.add("holdBaby", { // bracos em berco na frente do peito, balanco leve
  loop: true, period: 24,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 58 }, { f: 12, v: 64, ease: "sine" }, { f: 24, v: 58, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: 22 }]),
    torsoPitch: [{ f: 0, v: 8 }],
    headPitch: [{ f: 0, v: 18 }],
  },
});

// Video 04 (cantina, aprovado 2026-12-13): segurar/morder/lavar/carregar/contar/gravar.
// v2 contato (Rafael 2026-12-13): roll NEGATIVO nas poses de segurar = maos para dentro,
// nas laterais/embaixo do objeto, nunca cobrindo o rosto/olho do objeto-personagem.
clips.add("pushGrip", { // empurrando carrinho: maos plantadas nas alcas altura cintura, nunca rosto
  loop: true, period: 24,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 56 }, { f: 12, v: 59, ease: "sine" }, { f: 24, v: 56, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: -12 }]),
    headPitch: [{ f: 0, v: 6 }], torsoPitch: [{ f: 0, v: 9 }],
    "L.hipPitch": [{ f: 0, v: 20 }, { f: 12, v: -20, ease: "sine" }, { f: 24, v: 20, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -20 }, { f: 12, v: 20, ease: "sine" }, { f: 24, v: -20, ease: "sine" }],
  },
});
clips.add("holdBoth", { // segurando algo com as duas maos na frente do peito, balanco leve
  loop: true, period: 24,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 73 }, { f: 12, v: 75, ease: "sine" }, { f: 24, v: 73, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: -16 }]),
    headPitch: [{ f: 0, v: 10 }, { f: 12, v: 14, ease: "sine" }, { f: 24, v: 10, ease: "sine" }],
    torsoPitch: [{ f: 0, v: 5 }],
  },
});
clips.add("bite", { // mordida: maos sobem, cabeca desce ate o lanche e volta
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 68 }, { f: 8, v: 96, ease: "smooth" }, { f: 13, v: 96 }, { f: 22, v: 68, ease: "smooth" }]),
    ...both("shoulderRoll", [{ f: 0, v: -12 }]),
    headPitch: [{ f: 0, v: 8 }, { f: 9, v: 30, ease: "smooth" }, { f: 14, v: 30 }, { f: 23, v: 8, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 4 }, { f: 10, v: 12, ease: "smooth" }, { f: 23, v: 4, ease: "smooth" }],
  },
});
clips.add("washScrub", { // esfregando bandeja na pia: bracos alternados, tronco inclinado
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 64 }, { f: 6, v: 46, ease: "sine" }, { f: 12, v: 64, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 46 }, { f: 6, v: 64, ease: "sine" }, { f: 12, v: 46, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: -8 }]),
    torsoPitch: [{ f: 0, v: 14 }], headPitch: [{ f: 0, v: 20 }],
  },
});
clips.add("carryBox", { // andando com caixa nas duas maos (pernas de desenho)
  loop: true, period: 20,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 70 }]),
    ...both("shoulderRoll", [{ f: 0, v: -10 }]),
    torsoPitch: [{ f: 0, v: 7 }], headPitch: [{ f: 0, v: 6 }],
    "L.hipPitch": [{ f: 0, v: 20 }, { f: 10, v: -20, ease: "sine" }, { f: 20, v: 20, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -20 }, { f: 10, v: 20, ease: "sine" }, { f: 20, v: -20, ease: "sine" }],
  },
});
clips.add("countFingers", { // contando nos dedos: uma mao levantada, outra apontando, cabeca marcando
  loop: true, period: 16,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 88 }], "L.shoulderRoll": [{ f: 0, v: 30 }],
    "R.shoulderPitch": [{ f: 0, v: 64 }, { f: 8, v: 78, ease: "sine" }, { f: 16, v: 64, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 8 }],
    headPitch: [{ f: 0, v: 12 }, { f: 8, v: 20, ease: "sine" }, { f: 16, v: 12, ease: "sine" }],
    headYaw: [{ f: 0, v: -8 }, { f: 8, v: 8, ease: "sine" }, { f: 16, v: -8, ease: "sine" }],
  },
});
clips.add("phoneRec", { // segurando o celular levantado, gravando
  loop: true, period: 28,
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 104 }, { f: 14, v: 110, ease: "sine" }, { f: 28, v: 104, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: -4 }],
    "L.shoulderPitch": [{ f: 0, v: 24 }], "L.shoulderRoll": [{ f: 0, v: 20 }],
    headYaw: [{ f: 0, v: -10 }], torsoPitch: [{ f: 0, v: 4 }],
  },
});
clips.add("noFinger", { // sinal de "nao" com o dedo: braco levantado balancando, cabeca negando
  loop: true, period: 12,
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 98 }],
    "R.shoulderRoll": [{ f: 0, v: 8 }, { f: 6, v: 40, ease: "sine" }, { f: 12, v: 8, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: 14 }], "L.shoulderRoll": [{ f: 0, v: 24 }],
    headYaw: [{ f: 0, v: -14 }, { f: 6, v: 14, ease: "sine" }, { f: 12, v: -14, ease: "sine" }],
  },
});
clips.add("armsCrossed", { // bracos cruzados de autoridade
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 52 }]),
    "L.shoulderRoll": [{ f: 0, v: -30 }], "R.shoulderRoll": [{ f: 0, v: -30 }],
    torsoPitch: [{ f: 0, v: 3 }], headPitch: [{ f: 0, v: 6 }],
  },
});
clips.add("singSway", { // cantando segurando o lanche com vela: balanco de aniversario
  loop: true, period: 20,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 73 }, { f: 10, v: 75, ease: "sine" }, { f: 20, v: 73, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: -11 }]),
    headYaw: [{ f: 0, v: -13 }, { f: 10, v: 13, ease: "sine" }, { f: 20, v: -13, ease: "sine" }],
    rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.1, ease: "sine" }, { f: 10, v: 0, ease: "sine" }, { f: 15, v: 0.1, ease: "sine" }, { f: 20, v: 0, ease: "sine" }],
  },
});
clips.add("cookPan", { // cozinhando: frigideira chacoalhando numa mao
  loop: true, period: 14,
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 54 }, { f: 7, v: 66, ease: "sine" }, { f: 14, v: 54, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: -6 }],
    "L.shoulderPitch": [{ f: 0, v: 44 }], "L.shoulderRoll": [{ f: 0, v: -8 }],
    torsoPitch: [{ f: 0, v: 11 }], headPitch: [{ f: 0, v: 16 }],
  },
});
clips.add("bellyHold", { // maos na barriga roncando
  loop: true, period: 20,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 40 }, { f: 10, v: 46, ease: "sine" }, { f: 20, v: 40, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: 10 }]),
    torsoPitch: [{ f: 0, v: 9 }], headPitch: [{ f: 0, v: 14 }],
  },
});
clips.add("recoil", { // recuando de susto: tronco pra tras, maos levantadas
  tracks: {
    torsoPitch: [{ f: 0, v: 2 }, { f: 8, v: -9, ease: "smooth" }],
    ...both("shoulderPitch", [{ f: 0, v: 20 }, { f: 8, v: 72, ease: "smooth" }]),
    ...both("shoulderRoll", [{ f: 0, v: 30 }, { f: 8, v: 48, ease: "smooth" }]),
    headPitch: [{ f: 0, v: 4 }, { f: 8, v: -8, ease: "smooth" }],
  },
});
clips.add("lieSleep", { // Rafael 19/12: fingindo dormir DEITADO na cama, respiracao lenta, braco pendurado
  loop: true, period: 48,
  tracks: {
    rootY: [{ f: 0, v: -0.55 }, { f: 24, v: -0.47, ease: "sine" }, { f: 48, v: -0.55, ease: "sine" }],
    torsoPitch: [{ f: 0, v: 78 }, { f: 24, v: 75, ease: "sine" }, { f: 48, v: 78, ease: "sine" }],
    headPitch: [{ f: 0, v: -58 }],
    ...both("hipPitch", [{ f: 0, v: -78 }]),
    "R.shoulderPitch": [{ f: 0, v: 72 }], "R.shoulderRoll": [{ f: 0, v: 38 }],
    "L.shoulderPitch": [{ f: 0, v: 18 }], "L.shoulderRoll": [{ f: 0, v: 12 }],
  },
});
