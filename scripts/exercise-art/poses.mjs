// Definição de pose inicial (A, fantasma) e final (B, destaque) + equipamento de cada exercício.
// Mundo: y para baixo, chão em y=300 (tornozelo em pé ~292). Figura olha para +x.
import * as F from './figure.mjs'
const { pad, post, box, barbellSide, barbellFront, dumbbell, pulley, cable, weightStack, barEnd, capsule, triGrip } = F

export const EXERCISES = {}
const add = (slug, d) => { EXERCISES[slug] = d }
const rad = (d) => (d * Math.PI) / 180
const sin = (d) => Math.sin(rad(d)), cos = (d) => Math.cos(rad(d))
const TL = 76
const sho = (hip, t) => [hip[0] + sin(t) * TL, hip[1] - cos(t) * TL]
/** ponto ao longo do tronco (t px) deslocado -off para as costas */
const tp = (hip, t, s, off = 32) => [hip[0] + sin(t) * s - cos(t) * off, hip[1] - cos(t) * s - sin(t) * off]
const bpad = (hip, t, s0, s1, off = 32, th = 16) => pad(tp(hip, t, s0, off), tp(hip, t, s1, off), th)
const bb = (J, r = 24) => barbellSide(J.hand, r)
const dbs = (J, m = 'end') => dumbbell(J.hand2, m) + dumbbell(J.hand, m)
const leg = (x, y0) => post([x, y0], [x, 300])
const flatBench = () => pad([116, 246], [290, 246], 16) + leg(138, 254) + leg(268, 254)
const LYING = { hip: [250, 214], torso: -90, foot: [300, 292], knee: [0.4, -1], fa: 0 }
const STAND = { hip: [190, 168], torso: 0, foot: [190, 292], foot2: [178, 292], knee: [1, 0], elb: [-0.5, 1] }
const hang = { s: [2, 86] }
const seatedUp = (hx = 190, hy = 238) => pad([hx - 40, hy + 28], [hx + 50, hy + 28], 16) + leg(hx - 5, hy + 36) + pad([hx - 36, hy - 108], [hx - 36, hy + 24], 16)

// ======================= PEITO =======================
add('supino-reto-barra', {
  stat: flatBench, held: (J) => bb(J), hl: ['chest'],
  A: { ...LYING, hand: { s: [8, -34] }, elb: [1, 0.2] },
  B: { ...LYING, hand: { s: [6, -84] }, elb: [-1, 0] },
  arr: [{ t: 'hand', o: [50, 0] }],
})
add('supino-fechado', {
  stat: flatBench, held: (J) => bb(J), hl: ['triceps', 'chest'],
  A: { ...LYING, hand: { s: [8, -34] }, elb: [1, 0.6] },
  B: { ...LYING, hand: { s: [6, -84] }, elb: [-1, 0] },
  arr: [{ t: 'hand', o: [50, 0] }],
})
{
  const hip = [252, 208], t = -45
  add('supino-inclinado-halteres', {
    stat: () => bpad(hip, t, -14, 150) + pad([215, 240], [292, 240], 16) + leg(228, 248) + leg(282, 248) + post(tp(hip, t, 90), [tp(hip, t, 90)[0], 300]),
    held: (J) => dbs(J), hl: ['chest'],
    A: { hip, torso: t, foot: [300, 292], knee: [0.3, -1], hand: { t: [-10, 32] }, elb: [-0.3, 1] },
    B: { hip, torso: t, foot: [300, 292], knee: [0.3, -1], hand: { s: [8, -84] }, elb: [-1, 0] },
    arr: [{ t: 'hand', o: [48, 0] }],
  })
}
{
  const hip = [262, 184], t = -112
  add('supino-declinado-barra', {
    stat: () => bpad(hip, t, -26, 140) + leg(284, 212) + leg(172, 256) + pad([332, 212], [332, 252], 14) + leg(332, 258),
    held: (J) => bb(J), hl: ['chest'],
    A: { hip, torso: t, foot: [314, 236], knee: [0.3, -1], hand: { t: [-10, 34] }, elb: [0.3, 1] },
    B: { hip, torso: t, foot: [314, 236], knee: [0.3, -1], hand: { s: [6, -84] }, elb: [-1, 0] },
    arr: [{ t: 'hand', o: [50, 0] }],
  })
}
add('crucifixo-reto-halteres', {
  stat: flatBench, held: (J) => dbs(J), hl: ['chest'],
  A: { ...LYING, hand: { s: [-2, -18] }, elb: [0.3, -1] },
  B: { ...LYING, hand: { s: [10, -78] }, elb: [-0.3, -1] },
  arr: [{ t: 'hand', o: [48, 0], b: -26 }],
})
add('crossover-polia', {
  view: 'front',
  stat: () => post([40, 36], [40, 300]) + post([340, 36], [340, 300]) + pulley([40, 36]) + pulley([340, 36]),
  held: (J) => cable([40, 36], J.hand) + cable([340, 36], J.hand2) + barEnd(J.hand, 8) + barEnd(J.hand2, 8), hl: ['chest'],
  A: { hip: [190, 170], torso: 0, foot: [166, 292], foot2: [214, 292], knee: [-1, 0], knee2: [1, 0], hand: [84, 112], hand2: [296, 112], elb: [-0.3, 1], elb2: [0.3, 1] },
  B: { hip: [190, 170], torso: 0, foot: [166, 292], foot2: [214, 292], knee: [-1, 0], knee2: [1, 0], hand: [180, 170], hand2: [200, 170], elb: [-1, 0.3], elb2: [1, 0.3] },
  arr: [{ t: 'hand', b: 30 }, { t: 'hand2', b: -30 }],
})
add('peck-deck', {
  view: 'front',
  stat: () => pad([190, 106], [190, 250], 78) + pad([130, 270], [250, 270], 18) + leg(150, 278) + leg(230, 278),
  held: (J) => capsule(J.arms[0].wr, J.arms[0].el, 22, F.C.eq) + capsule(J.arms[1].wr, J.arms[1].el, 22, F.C.eq), hl: ['chest'],
  A: { hip: [190, 238], torso: 0, foot: [158, 292], foot2: [222, 292], kn: [[160, 256], [220, 256]], hand: [114, 118], hand2: [266, 118], el: [[119, 160], [261, 160]] },
  B: { hip: [190, 238], torso: 0, foot: [158, 292], foot2: [222, 292], kn: [[160, 256], [220, 256]], hand: [177, 190], hand2: [203, 190], el: [[146, 204], [234, 204]] },
  arr: [{ t: 'hand', b: -18 }, { t: 'hand2', b: 18 }],
})
{
  const A = { hip: [196, 235], torso: 66, foot: [74, 271], fa: 65, foot2: [62, 271], fa2: 65, knee: [0, -1], hand: [265, 290], hand2: [255, 290], elb: [-1, 0.2], head: -28 }
  add('flexao-bracos', {
    held: () => '', hl: ['chest', 'triceps'],
    A: { ...A },
    B: { ...A, hip: [190, 262], torso: 75, elb: [-1, -0.2] },
    arr: [{ t: 'sh', o: [-46, -8] }],
  })
}

// ======================= COSTAS =======================
add('puxada-frontal', {
  stat: () => post([110, 300], [110, 16]) + post([110, 16], [236, 16]) + pulley([236, 16]) + pad([150, 266], [240, 266], 16) + leg(170, 274) +
    pad([236, 204], [278, 200], 14),
  held: (J) => cable([236, 16], J.hand) + barEnd(J.hand, 10), hl: ['back'],
  A: { hip: [205, 232], torso: -12, foot: [290, 292], knee: [0.3, -1], hand: [226, 80], hand2: [218, 82], elb: [-0.3, 1], head: 8 },
  B: { hip: [205, 232], torso: -12, foot: [290, 292], knee: [0.3, -1], hand: { s: [24, 2] }, hand2: { s: [16, 0] }, elb: [-1, 0.6], head: 8 },
  arr: [{ t: 'hand', o: [30, 6] }],
})
add('remada-curvada-barra', {
  held: (J) => bb(J), hl: ['back'],
  A: { ...STAND, hip: [160, 185], torso: 50, hand: hang, hand2: hang, elb: [-1, 0.2], head: -22 },
  B: { ...STAND, hip: [160, 185], torso: 50, hand: { h: [58, 4] }, hand2: { h: [54, 2] }, elb: [-1, -0.4], head: -22 },
  arr: [{ t: 'hand', o: [48, 0], b: -10 }],
})
add('remada-baixa-triangulo', {
  stat: () => pad([80, 262], [172, 262], 16) + leg(100, 270) + leg(152, 270) + post([274, 188], [274, 246], 12),
  held: (J) => cable([306, 262], J.hand) + capsule([J.hand[0], J.hand[1] - 12], [J.hand[0], J.hand[1] + 12], 8, F.C.eqPale),
  hl: ['back'],
  A: { hip: [130, 236], torso: 25, foot: [254, 230], fa: -85, foot2: [244, 228], knee: [0, -1], hand: { s: [78, 34] }, hand2: { s: [74, 30] }, elb: [0, 1], head: -20 },
  B: { hip: [130, 236], torso: -6, foot: [254, 230], fa: -85, foot2: [244, 228], knee: [0, -1], hand: { s: [38, 48] }, hand2: { s: [34, 44] }, elb: [-1, 0.3], head: 0 },
  arr: [{ t: 'hand', o: [0, 26], b: 0 }],
})
add('remada-unilateral-halter', {
  stat: () => pad([100, 244], [240, 244], 16) + leg(118, 252) + leg(200, 252),
  held: (J) => dumbbell(J.hand, 'horiz'), hl: ['back'],
  A: { hip: [140, 190], torso: 80, foot: [112, 292], knee: [1, 0], foot2: [96, 228], fa2: 175, kn: [null, [170, 226]], hand: hang, hand2: [228, 228], elb2: [1, 0.3], elb: [-1, 0], head: -35 },
  B: { hip: [140, 190], torso: 80, foot: [112, 292], knee: [1, 0], foot2: [96, 228], fa2: 175, kn: [null, [170, 226]], hand: { h: [52, 6] }, hand2: [228, 228], elb2: [1, 0.3], elb: [-1, -0.7], head: -35 },
  arr: [{ t: 'hand', o: [40, 0], b: -10 }],
})
add('barra-fixa', {
  floor: 330,
  stat: () => post([335, 22], [335, 330]) + post([335, 22], [214, 22]),
  held: (J) => barEnd([216, 22], 9), hl: ['back'],
  A: { hip: [212, 184], torso: 0, foot: [196, 304], knee: [1, 0.2], hand: [216, 26], elb: [-0.5, 1] },
  B: { hip: [206.6, 113.3], torso: -8, foot: [190, 232], knee: [1, 0.2], hand: [216, 26], elb: [-1, 1] },
  arr: [{ t: 'hip', o: [-62, 0] }],
})
add('pulldown-corda', {
  stat: () => post([310, 300], [310, 8]) + post([310, 8], [250, 8]) + pulley([250, 8]),
  held: (J) => cable([250, 8], J.hand) + barEnd(J.hand, 8), hl: ['back'],
  A: { ...STAND, hip: [170, 170], torso: 20, foot: [190, 292], hand: [238, 44], hand2: [232, 42], elb: [0, 1], head: -12 },
  B: { ...STAND, hip: [170, 170], torso: 20, foot: [190, 292], hand: { s: [6, 82] }, hand2: { s: [2, 80] }, elb: [-1, 0], head: -12 },
  arr: [{ t: 'hand', o: [34, 0] }],
})
add('levantamento-terra', {
  held: (J) => bb(J, 26), hl: ['back', 'glute'],
  A: { ...STAND, hip: [134, 235], torso: 50, hand: hang, hand2: hang, elb: [-1, 0], head: -30 },
  B: { ...STAND, hip: [190, 168], torso: -3, hand: { s: [4, 84] }, hand2: { s: [2, 82] }, elb: [-1, 0.2] },
  arr: [{ t: 'hip', o: [-56, 0] }],
})

// ======================= OMBROS =======================
add('desenvolvimento-halteres', {
  stat: () => seatedUp(), held: (J) => dbs(J), hl: ['delt'],
  A: { hip: [190, 238], torso: -2, foot: [248, 292], knee: [0.3, -1], hand: { s: [14, -14] }, hand2: { s: [10, -12] }, elb: [-0.5, 1] },
  B: { hip: [190, 238], torso: -2, foot: [248, 292], knee: [0.3, -1], hand: { s: [6, -84] }, hand2: { s: [2, -84] }, elb: [-1, 0] },
  arr: [{ t: 'hand', o: [50, 0] }],
})
add('desenvolvimento-militar-barra', {
  held: (J) => bb(J, 22), hl: ['delt'],
  A: { ...STAND, hand: { s: [18, -4] }, hand2: { s: [14, -4] }, elb: [-0.3, 1] },
  B: { ...STAND, hand: { s: [6, -84] }, hand2: { s: [2, -84] }, elb: [-1, 0] },
  arr: [{ t: 'hand', o: [56, 0] }],
})
add('elevacao-lateral', {
  view: 'front',
  held: (J) => dumbbell(J.hand, 'end') + dumbbell(J.hand2, 'end'), hl: ['delt'],
  A: { hip: [190, 168], torso: 0, foot: [166, 292], foot2: [214, 292], knee: [-1, 0], knee2: [1, 0], hand: [150, 172], hand2: [230, 172], elb: [-1, 0.5], elb2: [1, 0.5] },
  B: { hip: [190, 168], torso: 0, foot: [166, 292], foot2: [214, 292], knee: [-1, 0], knee2: [1, 0], hand: [84, 98], hand2: [296, 98], elb: [0, 1], elb2: [0, 1] },
  arr: [{ t: 'hand', b: -22 }, { t: 'hand2', b: 22 }],
})
add('elevacao-frontal', {
  held: (J) => dbs(J), hl: ['delt'],
  A: { ...STAND, hand: { s: [10, 84] }, hand2: { s: [6, 82] }, elb: [-1, 0.3] },
  B: { ...STAND, hand: { s: [84, 6] }, hand2: { s: [80, 4] }, elb: [0, 1] },
  arr: [{ t: 'hand', o: [10, 0], b: 24 }],
})
add('crucifixo-inverso', {
  view: 'front',
  held: (J) => dumbbell(J.hand, 'end') + dumbbell(J.hand2, 'end'), hl: ['delt'],
  A: { hip: [190, 176], torso: 0, tl: 0.5, hd: -8, foot: [168, 292], foot2: [212, 292], knee: [-1, 0], knee2: [1, 0], hand: [168, 246], hand2: [212, 246], elb: [-1, 0.5], elb2: [1, 0.5] },
  B: { hip: [190, 176], torso: 0, tl: 0.5, hd: -8, foot: [168, 292], foot2: [212, 292], knee: [-1, 0], knee2: [1, 0], hand: [84, 166], hand2: [296, 166], elb: [0, 1], elb2: [0, 1] },
  arr: [{ t: 'hand', b: -22 }, { t: 'hand2', b: 22 }],
})
add('encolhimento-halteres', {
  held: (J) => dbs(J), hl: ['trap'],
  A: { ...STAND, hand: hang, hand2: { s: [-2, 84] }, elb: [-1, 0.2] },
  B: { ...STAND, shr: 15, hand: { s: [2, 71] }, hand2: { s: [-2, 69] }, elb: [-1, 0.2] },
  arr: [{ t: 'hand', o: [46, 0] }],
})
add('face-pull', {
  stat: () => post([330, 300], [330, 60]) + pulley([318, 92]),
  held: (J) => cable([318, 92], J.hand) + barEnd(J.hand, 8), hl: ['rdelt', 'trap'],
  A: { ...STAND, torso: -5, hand: { s: [84, 2] }, hand2: { s: [80, 0] }, elb: [0, 1] },
  B: { ...STAND, torso: -5, hand: { s: [24, -20] }, hand2: { s: [20, -22] }, elb: [-0.3, -1] },
  arr: [{ t: 'hand', o: [0, 26], b: 18 }],
})

// ======================= BÍCEPS =======================
add('rosca-direta-barra', {
  held: (J) => bb(J, 20), hl: ['biceps'],
  A: { ...STAND, hand: { s: [18, 80] }, hand2: { s: [14, 78] } },
  B: { ...STAND, hand: { s: [40, 18] }, hand2: { s: [36, 16] }, elb: [-1, 1] },
  arr: [{ t: 'hand', o: [32, 0], b: 22 }],
})
add('rosca-alternada-halteres', {
  held: (J) => dbs(J), hl: ['biceps'],
  A: { ...STAND, hand: { s: [8, 84] }, hand2: { s: [-6, 84] } },
  B: { ...STAND, hand: { s: [40, 18] }, hand2: { s: [-6, 84] }, elb: [-1, 1] },
  arr: [{ t: 'hand', o: [32, 0], b: 22 }],
})
add('rosca-martelo', {
  held: (J) => dbs(J, 'horiz'), hl: ['biceps', 'forearm'],
  A: { ...STAND, hand: { s: [8, 84] }, hand2: { s: [-6, 84] } },
  B: { ...STAND, hand: { s: [40, 18] }, hand2: { s: [-6, 84] }, elb: [-1, 1] },
  arr: [{ t: 'hand', o: [36, 0], b: 22 }],
})
add('rosca-scott', {
  stat: () => pad([183, 182], [225, 232], 18) + post([214, 226], [236, 300], 12) + pad([115, 266], [205, 266], 16) + leg(160, 274),
  held: (J) => barEnd(J.hand, 11), hl: ['biceps'],
  A: { hip: [160, 236], torso: 12, foot: [250, 292], knee: [0.4, -1], el: [[210, 192]], hand: [237, 224], hand2: [233, 222], elb2: [0.5, 1], head: -15 },
  B: { hip: [160, 236], torso: 12, foot: [250, 292], knee: [0.4, -1], el: [[210, 192]], hand: [200, 150], hand2: [196, 150], elb2: [0.5, 1], head: -15 },
  arr: [{ t: 'hand', o: [30, 0], b: -26 }],
})
add('rosca-concentrada', {
  stat: () => pad([120, 266], [215, 266], 16) + leg(135, 274) + leg(200, 274),
  held: (J) => dumbbell(J.hand, 'end'), hl: ['biceps'],
  A: { hip: [175, 236], torso: 52, foot: [268, 292], foot2: [256, 292], knee: [0.5, -1], hand: { s: [10, 86] }, hand2: [214, 250], elb: [-1, 0.2], elb2: [0.5, 1], head: -35 },
  B: { hip: [175, 236], torso: 52, foot: [268, 292], foot2: [256, 292], knee: [0.5, -1], hand: { s: [28, 24] }, hand2: [214, 250], elb: [0.3, 1], elb2: [0.5, 1], head: -35 },
  arr: [{ t: 'hand', o: [30, 0], b: 22 }],
})
add('rosca-polia-baixa', {
  stat: () => box(314, 276, 354, 300) + pulley([328, 282], 10),
  held: (J) => cable([328, 282], J.hand) + barEnd(J.hand, 11), hl: ['biceps'],
  A: { ...STAND, hand: { s: [22, 80] }, hand2: { s: [18, 78] } },
  B: { ...STAND, hand: { s: [40, 18] }, hand2: { s: [36, 16] }, elb: [-1, 1] },
  arr: [{ t: 'hand', o: [34, -6], b: 22 }],
})

// ======================= TRÍCEPS =======================
add('triceps-pulley-corda', {
  stat: () => post([300, 300], [300, 10]) + post([300, 10], [232, 10]) + pulley([232, 10]),
  held: (J) => cable([232, 10], J.hand) + barEnd(J.hand, 8), hl: ['triceps'],
  A: { ...STAND, torso: 6, hand: { s: [46, 44] }, hand2: { s: [42, 42] }, elb: [-1, 0.5] },
  B: { ...STAND, torso: 6, hand: { s: [12, 84] }, hand2: { s: [8, 82] }, elb: [-1, 0.2] },
  arr: [{ t: 'hand', o: [34, 0], b: 0 }],
})
add('triceps-testa-barra-w', {
  stat: flatBench, held: (J) => barbellSide(J.hand, 18), hl: ['triceps'],
  A: { ...LYING, hand: { s: [2, -84] }, elb: [-1, 0] },
  B: { ...LYING, hand: { s: [-30, -46] }, elb: [0.3, -1] },
  arr: [{ t: 'hand', o: [44, -4], b: 20 }],
})
add('triceps-frances-halter', {
  stat: () => seatedUp(), held: (J) => dumbbell([J.hand[0], J.hand[1] + 10], 'vert'), hl: ['triceps'],
  A: { hip: [190, 238], torso: -2, foot: [248, 292], knee: [0.3, -1], hand: { s: [2, -84] }, hand2: { s: [0, -82] }, elb: [-1, 0] },
  B: { hip: [190, 238], torso: -2, foot: [248, 292], knee: [0.3, -1], hand: { s: [-24, -22] }, hand2: { s: [-26, -24] }, elb: [0.2, -1] },
  arr: [{ t: 'hand', o: [48, 0], b: 20 }],
})
add('triceps-banco-mergulho', {
  stat: () => pad([48, 244], [172, 244], 16) + leg(70, 252) + leg(140, 252),
  held: () => '', hl: ['triceps'],
  A: { hip: [160, 226], torso: -10, foot: [268, 290], fa: -15, knee: [0, -1], hand: [150, 232], hand2: [146, 232], elb: [-1, 0] },
  B: { hip: [160, 268], torso: -10, foot: [268, 290], fa: -15, knee: [0, -1], hand: [150, 232], hand2: [146, 232], elb: [-1, 0.3] },
  arr: [{ t: 'sh', o: [-52, 0] }],
})
add('triceps-coice', {
  stat: () => pad([214, 246], [292, 246], 16) + leg(230, 254) + leg(278, 254),
  held: (J) => dumbbell(J.hand, 'end'), hl: ['triceps'],
  A: { hip: [130, 196], torso: 65, foot: [170, 292], foot2: [158, 292], knee: [1, -0.2], el: [[157, 183]], hand: [161, 224], hand2: [248, 234], elb2: [0, -1], head: -35 },
  B: { hip: [130, 196], torso: 65, foot: [170, 292], foot2: [158, 292], knee: [1, -0.2], el: [[157, 183]], hand: [115, 188], hand2: [248, 234], elb2: [0, -1], head: -35 },
  arr: [{ t: 'hand', o: [0, 36], b: 14 }],
})

// ======================= QUADRÍCEPS =======================
const onBack = { t: [10, -6] }
add('agachamento-livre', {
  held: (J) => barbellSide([J.sh[0] + J.dir[0] * 10 - J.nrm[0] * 8, J.sh[1] + J.dir[1] * 10 - J.nrm[1] * 8], 22), hl: ['quad', 'glute'],
  A: { ...STAND, hand: onBack, hand2: onBack, elb: [-0.6, 0.8] },
  B: { ...STAND, hip: [140, 236], torso: 38, hand: onBack, hand2: onBack, elb: [-0.6, 0.8], head: -30 },
  arr: [{ t: 'hip', o: [-56, 0] }],
})
{
  // leg press 45: trilho x+y=376, direção (0.707,-0.707)
  const hip = [110, 246], t = -62
  const stat = () => capsule([96, 280], [300, 76], 12, F.C.eq) + bpad(hip, t, -30, 130) + leg(122, 288) + leg(285, 100)
  const plat = (c) => pad([c[0] - 42, c[1] - 42], [c[0] + 42, c[1] + 42], 14)
  const base = { hip, torso: t, knee: [-0.5, -1], hand: [124, 214], hand2: [120, 216], elb: [0, 1], head: 8 }
  add('leg-press-45', {
    stat, heldBack: (J, ph) => plat([J.foot[0] + 14, J.foot[1] - 14]), hl: ['quad', 'glute'],
    A: { ...base, foot: [177, 199], fa: -135, foot2: [171, 205], fa2: -135 },
    B: { ...base, foot: [205, 171], fa: -135, foot2: [199, 177], fa2: -135 },
    arr: [{ t: 'foot', o: [-34, -34] }],
  })
  add('panturrilha-leg-press', {
    stat, heldBack: (J, ph) => plat(ph === 'A' ? [212, 164] : [226.8, 149.2]), hl: ['calf'],
    A: { ...base, foot: [198, 178], fa: -135, foot2: [192, 184], fa2: -135 },
    B: { ...base, foot: [206.5, 169.5], fa: -112, foot2: [200.5, 175.5], fa2: -112 },
    arr: [{ p: [250, 200], q: [272, 178] }],
  })
}
{
  const seat = () => pad([95, 262], [185, 262], 16) + leg(115, 270) + pad([102, 150], [108, 248], 16)
  const lever = (J, c) => capsule([160, 268], c, 8, F.C.eq) + barEnd(c, 10)
  const hip = [140, 232]
  add('cadeira-extensora', {
    stat: seat, hl: ['quad'],
    heldBack: () => '',
    held: (J, ph) => lever(J, ph === 'A' ? [J.foot[0] + 12, J.foot[1] - 8] : [J.foot[0] - 10, J.foot[1] - 12]),
    A: { hip, torso: -8, foot: [208, 290], knee: [0.5, -1], hand: { h: [24, 6] }, elb: [0, 1] },
    B: { hip, torso: -8, foot: [262, 206], fa: -55, knee: [0, -1], hand: { h: [24, 6] }, elb: [0, 1] },
    arr: [{ t: 'foot', o: [22, 0], b: 22 }],
  })
  add('cadeira-flexora', {
    stat: () => seat() + pad([172, 208], [232, 206], 14), hl: ['ham'],
    held: (J, ph) => lever(J, ph === 'A' ? [J.foot[0] - 6, J.foot[1] + 14] : [J.foot[0] - 14, J.foot[1] - 10]),
    A: { hip, torso: -8, foot: [262, 214], fa: -50, knee: [0, -1], hand: { h: [24, 6] }, elb: [0, 1] },
    B: { hip, torso: -8, foot: [212, 290], knee: [0.5, -1], hand: { h: [24, 6] }, elb: [0, 1] },
    arr: [{ t: 'foot', o: [18, 8], b: -20 }],
  })
}
{
  const hA = [185, 175], hB = [200.5, 233], t = -15
  add('agachamento-hack', {
    stat: () => capsule(tp(hB, t, -70, 32), tp(hA, t, 125, 32), 10, F.C.eq),
    heldBack: (J) => bpad(J.hip, t, -24, 120, 32, 18),
    hl: ['quad', 'glute'],
    A: { hip: hA, torso: t, foot: [232, 289], knee: [1, -0.3], hand: { h: [20, -22] }, elb: [0, 1] },
    B: { hip: hB, torso: t, foot: [232, 289], knee: [1, -0.3], hand: { h: [20, -22] }, elb: [0, 1] },
    arr: [{ t: 'hip', o: [-78, 0] }],
  })
}
add('afundo-halteres', {
  held: (J) => dbs(J), hl: ['quad', 'glute'],
  A: { hip: [172, 196], torso: 0, foot: [250, 291], knee: [1, -0.3], foot2: [78, 272], fa2: 55, knee2: [0.3, 1], hand: { s: [4, 84] }, hand2: { s: [0, 82] }, elb: [-1, 0] },
  B: { hip: [172, 232], torso: 0, foot: [250, 291], knee: [1, -0.3], foot2: [78, 272], fa2: 55, knee2: [0.3, 1], hand: { s: [4, 84] }, hand2: { s: [0, 82] }, elb: [-1, 0] },
  arr: [{ t: 'hip', o: [-60, 0] }],
})
add('agachamento-bulgaro', {
  stat: () => pad([40, 244], [122, 244], 16) + leg(55, 252) + leg(108, 252),
  held: (J) => dbs(J), hl: ['quad', 'glute'],
  A: { hip: [170, 200], torso: 8, foot: [245, 292], knee: [1, -0.3], foot2: [100, 226], fa2: 175, knee2: [0, 1], hand: { s: [4, 84] }, hand2: { s: [0, 82] }, elb: [-1, 0] },
  B: { hip: [172, 240], torso: 8, foot: [245, 292], knee: [1, -0.3], foot2: [100, 226], fa2: 175, knee2: [0, 1], hand: { s: [4, 84] }, hand2: { s: [0, 82] }, elb: [-1, 0] },
  arr: [{ t: 'hip', o: [-30, -4] }],
})

// ======================= POSTERIORES =======================
add('mesa-flexora', {
  stat: () => pad([180, 240], [350, 240], 16) + leg(205, 248) + leg(330, 248),
  held: (J, ph) => { const c = ph === 'A' ? [J.foot[0], J.foot[1] - 14] : [J.foot[0] + 14, J.foot[1]]; return capsule([150, 262], c, 8, F.C.eq) + barEnd(c, 10) },
  hl: ['ham'],
  A: { hip: [250, 208], torso: 90, foot: [124, 214], fa: 80, knee: [0, -1], hand: { s: [24, 18] }, hand2: { s: [20, 16] }, elb: [0, 1], head: 0 },
  B: { hip: [250, 208], torso: 90, foot: [196, 156], fa: 100, knee: [-1, 0.5], hand: { s: [24, 18] }, hand2: { s: [20, 16] }, elb: [0, 1], head: 0 },
  arr: [{ t: 'foot', o: [-10, -8], b: -14 }],
})
{
  const hold = (J) => bb(J, 24)
  add('stiff-barra', {
    held: hold, hl: ['ham', 'glute'],
    A: { ...STAND, hand: hang, hand2: hang, elb: [-1, 0.2] },
    B: { ...STAND, hip: [118, 196], torso: 65, hand: hang, hand2: hang, elb: [-1, 0.2], head: -30 },
    arr: [{ t: 'hip', o: [-50, 0] }],
  })
  add('stiff-halteres', {
    held: (J) => dbs(J), hl: ['ham', 'glute'],
    A: { ...STAND, hand: hang, hand2: { s: [-4, 84] }, elb: [-1, 0.2] },
    B: { ...STAND, hip: [118, 196], torso: 65, hand: hang, hand2: { s: [-4, 84] }, elb: [-1, 0.2], head: -30 },
    arr: [{ t: 'hip', o: [-50, 0] }],
  })
}
add('flexora-em-pe', {
  stat: () => post([278, 300], [278, 100]) + capsule([256, 134], [278, 134], 8, F.C.eqPale),
  held: (J, ph) => barEnd([J.foot[0], J.foot[1] - 14], 10), hl: ['ham'],
  A: { hip: [190, 168], torso: 0, foot: [176, 266], fa: 30, knee: [1, 0], foot2: [190, 292], knee2: [1, 0], hand: [264, 134], hand2: [262, 134], elb: [0, 1] },
  B: { hip: [190, 168], torso: 0, foot: [132, 214], fa: 90, knee: [1, 0.3], foot2: [190, 292], knee2: [1, 0], hand: [264, 134], hand2: [262, 134], elb: [0, 1] },
  arr: [{ t: 'foot', o: [-14, 0], b: -18 }],
})

// ======================= GLÚTEOS =======================
add('hip-thrust', {
  stat: () => pad([30, 246], [125, 246], 16) + leg(50, 254) + leg(110, 254),
  held: (J) => barbellSide([J.hip[0] + 6, J.hip[1] - 16], 24), hl: ['glute'],
  A: { hip: [176.2, 262.9], torso: -50, foot: [262, 292], knee: [0.3, -1], hand: { h: [6, -16] }, hand2: { h: [4, -16] }, elb: [0, 1] },
  B: { hip: [194, 214], torso: -90, foot: [262, 292], knee: [0.3, -1], hand: { h: [6, -16] }, hand2: { h: [4, -16] }, elb: [0, 1] },
  arr: [{ t: 'hip', o: [54, -10] }],
})
add('elevacao-pelvica', {
  hl: ['glute', 'ham'],
  A: { hip: [186, 274], torso: -90, foot: [250, 292], knee: [0.2, -1], hand: [172, 288], hand2: [166, 288], elb: [0, -1] },
  B: { hip: [177.1, 238.4], torso: -118, foot: [250, 292], knee: [0.2, -1], hand: [172, 288], hand2: [166, 288], elb: [0, -1] },
  arr: [{ t: 'hip', o: [50, -14] }],
})
add('abdutora', {
  view: 'front',
  stat: () => pad([140, 270], [240, 270], 18) + leg(160, 278) + leg(220, 278) + pad([190, 120], [190, 250], 78),
  held: (J) => {
    const k = (K, s) => capsule([K[0] + s * 17, K[1] - 28], [K[0] + s * 17, K[1] + 28], 16, F.C.eq)
    return k(J.legs[0].kn, -1) + k(J.legs[1].kn, 1)
  },
  hl: ['quad', 'glute'],
  A: { hip: [190, 240], torso: 0, foot: [160, 292], foot2: [220, 292], kn: [[166, 252], [214, 252]], hand: [152, 226], hand2: [228, 226], elb: [-1, 0.5], elb2: [1, 0.5] },
  B: { hip: [190, 240], torso: 0, foot: [108, 292], foot2: [272, 292], kn: [[120, 256], [260, 256]], hand: [152, 226], hand2: [228, 226], elb: [-1, 0.5], elb2: [1, 0.5] },
  arr: [{ p: [150, 226], q: [100, 226] }, { p: [230, 226], q: [280, 226] }],
})
add('gluteo-4-apoios-polia', {
  stat: () => post([24, 300], [24, 282]) + pulley([24, 282]),
  held: (J) => cable([24, 282], [J.foot[0], J.foot[1]]), hl: ['glute'],
  A: { hip: [150, 212], torso: 90, foot: [110, 262], fa: 90, knee: [0.8, 0.6], foot2: [88, 286], fa2: 170, knee2: [0.6, 1], hand: [236, 290], hand2: [228, 290], elb: [-1, 0], head: -25 },
  B: { hip: [150, 212], torso: 90, foot: [40, 184], fa: 70, knee: [0, -1], foot2: [88, 286], fa2: 170, knee2: [0.6, 1], hand: [236, 290], hand2: [228, 290], elb: [-1, 0], head: -25 },
  arr: [{ t: 'foot', o: [10, 30], b: 20 }],
})
add('agachamento-sumo', {
  view: 'front',
  held: (J) => dumbbell([190, (J.hand[1] + J.hand2[1]) / 2 + 6], 'vert'), hl: ['quad', 'glute'],
  A: { hip: [190, 176], torso: 0, foot: [138, 292], foot2: [242, 292], knee: [-1, 0], knee2: [1, 0], hand: [178, 184], hand2: [202, 184], elb: [-1, 0.3], elb2: [1, 0.3] },
  B: { hip: [190, 238], torso: 0, foot: [138, 292], foot2: [242, 292], knee: [-1, 0], knee2: [1, 0], hand: [178, 246], hand2: [202, 246], elb: [-1, 0.3], elb2: [1, 0.3] },
  arr: [{ t: 'hip', o: [92, 0] }],
})

// ======================= PANTURRILHA =======================
add('panturrilha-em-pe', {
  stat: () => box(192, 270, 300, 300),
  held: (J) => dbs(J), hl: ['calf'],
  A: { hip: [190, 143], torso: 0, foot: [188, 267], fa: -12, foot2: [176, 267], knee: [1, 0], hand: { s: [4, 84] }, hand2: { s: [0, 82] }, elb: [-1, 0.2] },
  B: { hip: [190, 121], torso: 0, foot: [190, 245], fa: 48, foot2: [178, 245], knee: [1, 0], hand: { s: [4, 84] }, hand2: { s: [0, 82] }, elb: [-1, 0.2] },
  arr: [{ t: 'hip', o: [-66, 0] }],
})
add('panturrilha-sentado', {
  stat: () => box(190, 284, 300, 300) + pad([105, 262], [190, 262], 16) + leg(125, 270),
  held: (J) => pad([186, 204], [250, 206], 20), hl: ['calf'],
  A: { hip: [150, 236], torso: -2, foot: [212, 280], fa: -10, foot2: [200, 280], knee: [0.2, -1], hand: { h: [44, -18] }, elb: [-1, 1] },
  B: { hip: [150, 236], torso: -2, foot: [220, 259], fa: 50, foot2: [208, 259], knee: [0.2, -1], hand: { h: [44, -18] }, elb: [-1, 1] },
  arr: [{ t: 'foot', o: [-20, -34] }],
})

// ======================= ABDÔMEN =======================
add('abdominal-crunch', {
  hl: ['abs'],
  A: { hip: [200, 274], torso: -90, foot: [262, 292], knee: [0, -1], hand: { t: [30, -4] }, hand2: { t: [28, -4] }, elb: [0, -1] },
  B: { hip: [200, 274], torso: -64, foot: [262, 292], knee: [0, -1], hand: { t: [30, -4] }, hand2: { t: [28, -4] }, elb: [-0.2, -1], head: 6 },
  arr: [{ t: 'head', o: [-16, -26], b: -14 }],
})
add('abdominal-infra', {
  hl: ['abs'],
  A: { hip: [190, 274], torso: -90, foot: [192, 152], fa: 80, knee: [1, 0], hand: [168, 290], hand2: [160, 290], elb: [0, -1] },
  B: { hip: [196, 250], torso: -86, foot: [204, 128], fa: 80, knee: [1, 0], hand: [168, 290], hand2: [160, 290], elb: [0, -1] },
  arr: [{ t: 'foot', o: [40, 0] }],
})
{
  const sh = [240, 238]
  add('prancha-isometrica', {
    hl: ['abs', 'glute'],
    B: { hip: [166.6, 257.7], torso: 75, foot: [52, 270], fa: 65, foot2: [64, 270], fa2: 65, knee: [0, -1], el: [[240, 284], [236, 282]], hand: [284, 286], hand2: [280, 284], head: -25 },
    arr: [],
  })
}
add('abdominal-na-polia', {
  stat: () => post([300, 300], [300, 10]) + post([300, 10], [228, 10]) + pulley([228, 10]),
  held: (J) => cable([228, 10], J.hand) + barEnd(J.hand, 8), hl: ['abs'],
  A: { hip: [190, 222], torso: 4, foot: [122, 284], fa: 175, knee: [1, 1], foot2: [112, 284], fa2: 175, knee2: [1, 1], hand: { t: [34, 10] }, hand2: { t: [32, 10] }, elb: [0, 1] },
  B: { hip: [190, 222], torso: 55, foot: [122, 284], fa: 175, knee: [1, 1], foot2: [112, 284], fa2: 175, knee2: [1, 1], hand: { t: [34, 14] }, hand2: { t: [32, 14] }, elb: [0, 1], head: 10 },
  arr: [{ t: 'sh', o: [-30, -18], b: 22 }],
})
add('elevacao-de-pernas', {
  floor: 330,
  stat: () => post([110, 330], [110, 22]) + post([110, 22], [214, 22]),
  held: () => barEnd([216, 22], 9), hl: ['abs'],
  A: { hip: [203, 184], torso: 0, foot: [196, 306], fa: 80, foot2: [190, 304], fa2: 80, knee: [1, 0.1], hand: [216, 26], elb: [-0.5, 1] },
  B: { hip: [203, 184], torso: 0, foot: [329, 184], fa: -80, foot2: [322, 190], fa2: -80, knee: [0, -1], hand: [216, 26], elb: [-0.5, 1] },
  arr: [{ t: 'foot', o: [-30, 0], b: 28 }],
})
add('abdominal-obliquo', {
  hl: ['abs'],
  A: { hip: [200, 274], torso: -90, foot: [262, 292], knee: [0, -1], hand: { t: [30, -4] }, hand2: { t: [28, -4] }, elb: [0, -1] },
  B: { hip: [200, 274], torso: -62, foot: [232, 240], knee: [-1, -0.6], foot2: [302, 266], knee2: [0, -1], hand: { t: [30, -4] }, hand2: { t: [28, -4] }, elb: [0.6, -0.8], head: 6 },
  arr: [{ t: 'head', o: [-16, -26], b: -14 }],
})

// ======================= UNILATERAIS =======================
add('step-up', {
  stat: () => box(204, 238, 292, 300),
  hl: ['quad', 'glute'],
  A: { hip: [170, 174], torso: 18, foot: [228, 230], knee: [1, -0.5], foot2: [152, 292], knee2: [1, 0], hand: { s: [-8, 84] }, hand2: { s: [16, 80] }, elb: [-1, 0.2] },
  B: { hip: [224, 106], torso: 3, foot: [230, 230], knee: [1, 0], foot2: [196, 208], fa2: 45, knee2: [1, 0], hand: { s: [4, 85] }, hand2: { s: [14, 80] }, elb: [-1, 0.2] },
  arr: [{ p: [118, 170], q: [164, 92], b: -14 }],
})
add('stiff-unilateral', {
  held: (J) => dumbbell(J.hand, 'end'), hl: ['ham', 'glute'],
  A: { hip: [170, 168], torso: 3, foot: [180, 292], knee: [1, 0], foot2: [142, 282], fa2: 40, knee2: [1, 0.3], hand: { s: [4, 85] }, hand2: { s: [-6, 84] }, elb: [-1, 0.2] },
  B: { hip: [160, 173], torso: 78, foot: [180, 292], knee: [1, 0], foot2: [38, 160], fa2: 100, knee2: [0, 1], hand: { s: [2, 86] }, hand2: { s: [-8, 85] }, elb: [-1, 0.2], head: -35 },
  arr: [{ p: [88, 270], q: [38, 202], b: 18 }],
})
add('equilibrio-unipodal-lateral', {
  view: 'front', hl: ['quad', 'glute'],
  // tronco reto, pé livre só um pouco fora do chão; a anilha passa de uma mão para a outra
  held: (J, ph) => { const h = ph === 'A' ? J.hand : J.hand2; return barbellSide([h[0], h[1] + 22], 27) },
  A: { hip: [196, 170], torso: 0, plainLeg: 0, foot: [164, 260], kn: [[170, 228]], foot2: [212, 293], knee2: [1, 0], hand: [108, 150], hand2: [284, 150], elb: [0, 1] },
  B: { hip: [196, 170], torso: 0, plainLeg: 0, foot: [164, 260], kn: [[170, 228]], foot2: [212, 293], knee2: [1, 0], hand: [108, 150], hand2: [284, 150], elb: [0, 1] },
  arr: [{ p: [166, 70], q: [86, 98], b: 22 }, { p: [226, 70], q: [306, 98], b: -22 }],
})
add('pistol-squat', {
  hl: ['quad', 'glute', 'calf'], // 'calf' só para a perna de apoio ficar inteira destacada
  // perna 0 = apoio (único pé no chão), toda abaixo da perna 1 = livre, esticada no ar
  A: { hip: [154, 172], torso: 8, foot: [170, 292], knee: [1, 0], foot2: [275, 200], fa2: -65, knee2: [0, -1], hand: { s: [82, -6] }, hand2: { s: [78, -8] }, elb: [0, 1] },
  B: { hip: [132, 236], torso: 32, foot: [170, 292], kn: [[196, 244]], foot2: [255, 264], fa2: -70, knee2: [0, -1], hand: { s: [76, -34] }, hand2: { s: [70, -38] }, elb: [0, 1], head: -12 },
  arr: [{ p: [88, 150], q: [88, 232] }],
})

// ======================= PEGADAS DE COSTAS =======================
add('puxada-triangulo', {
  stat: () => post([110, 300], [110, 16]) + post([110, 16], [236, 16]) + pulley([236, 16]) + pad([150, 266], [240, 266], 16) + leg(170, 274) +
    pad([236, 204], [278, 200], 14),
  held: (J) => { const g = [J.hand[0] + 2, J.hand[1] - 8]; const d = Math.hypot(236 - g[0], 16 - g[1]); return cable([236, 16], [g[0] + (236 - g[0]) * 30 / d, g[1] + (16 - g[1]) * 30 / d]) + triGrip(g, [236, 16]) },
  hl: ['back'],
  A: { hip: [205, 232], torso: -12, foot: [290, 292], knee: [0.3, -1], hand: [224, 86], hand2: [220, 86], elb: [-0.3, 1], head: 8 },
  B: { hip: [205, 232], torso: -16, foot: [290, 292], knee: [0.3, -1], hand: { s: [38, 12] }, hand2: { s: [34, 10] }, elb: [-0.6, 1], head: 6 },
  arr: [{ t: 'hand', o: [44, 0] }],
})
{
  const stat = () => pad([80, 262], [172, 262], 16) + leg(100, 270) + leg(152, 270) + post([274, 188], [274, 252], 12)
  // barra reta vista em perspectiva, atravessando as duas mãos
  const bar = ([x, y]) => capsule([x - 33, y + 15], [x + 33, y - 15], 9, F.C.eqPale) + barEnd([x - 33, y + 15], 7) + barEnd([x + 33, y - 15], 7)
  const base = { hip: [130, 236], foot: [252, 238], fa: -80, foot2: [242, 236], knee: [0, -1] }
  add('remada-baixa-barra', {
    stat, hl: ['back'],
    held: (J) => cable([306, 262], J.hand) + bar(J.hand),
    A: { ...base, torso: 24, hand: { s: [80, 30] }, hand2: { s: [76, 26] }, elb: [0, 1], head: -20 },
    B: { ...base, torso: -6, hand: { s: [38, 48] }, hand2: { s: [34, 44] }, elb: [-1, 0.3] },
    arr: [{ p: [236, 130], q: [164, 130] }],
  })
}
{
  const pivot = [34, 292]
  // ponto da barra logo abaixo da mão, onde o triângulo engata
  const hook = (J) => [J.hand[0], J.hand[1] + 28]
  const tbar = (J) => {
    const k = hook(J), d = Math.hypot(k[0] - pivot[0], k[1] - pivot[1])
    const ux = (k[0] - pivot[0]) / d, uy = (k[1] - pivot[1]) / d
    const plate = [k[0] + ux * 48, k[1] + uy * 48], end = [k[0] + ux * 88, k[1] + uy * 88]
    return post(pivot, end, 9, F.C.eqPale) + barbellSide(plate, 27)
  }
  const base = { hip: [140, 188], torso: 52, foot: [160, 292], foot2: [146, 292], knee: [1, 0], head: -24 }
  add('remada-cavalinho', {
    stat: () => box(16, 282, 52, 300),
    heldBack: (J) => tbar(J), held: (J) => triGrip(J.hand, hook(J), 30, 20), hl: ['back'],
    A: { ...base, hand: { s: [6, 84] }, hand2: { s: [2, 82] }, elb: [-1, 0.2] },
    B: { ...base, hand: { s: [-2, 46] }, hand2: { s: [-6, 44] }, elb: [-1, -0.6] },
    arr: [{ p: [104, 190], q: [104, 120] }],
  })
}

// ======================= MÁQUINAS =======================
// Marca visual das máquinas: pilha de pesos (ou anilha) + braço articulado cinza.
const arm = (pivot, c) => capsule(pivot, c, 11, F.C.eq) + pulley(pivot, 11)
const grip = (J) => barEnd(J.hand, 11)
/** pilha de pesos em x com coluna até o pivô */
const tower = (x, pivot, y0 = 170) => post([x, y0], [x, pivot[1]]) + post([x, pivot[1]], pivot) + weightStack(x, y0, 300)

{
  const pivot = [256, 50]
  const base = { hip: [190, 238], torso: -4, foot: [248, 292], knee: [0.3, -1] }
  add('supino-reto-maquina', {
    stat: () => seatedUp() + tower(92, pivot), heldBack: (J) => arm(pivot, J.hand), held: grip, hl: ['chest'],
    A: { ...base, hand: { s: [34, 22] }, elb: [-1, 0.3] },
    B: { ...base, hand: { s: [83, 14] }, elb: [0, 1] },
    arr: [{ p: [284, 192], q: [330, 192] }],
  })
}
{
  const hip = [186, 240], t = -24, pivot = [296, 262]
  const base = { hip, torso: t, foot: [250, 292], knee: [0.3, -1] }
  add('supino-inclinado-maquina', {
    stat: () => bpad(hip, t, -4, 112) + pad([148, 268], [232, 268], 16) + leg(182, 276) + weightStack(70, 150, 300) + post([70, 150], [70, 110]) + post([296, 262], [296, 300]),
    heldBack: (J) => arm(pivot, J.hand), held: grip, hl: ['chest'],
    A: { ...base, hand: { s: [32, 18] }, elb: [-0.3, 1] },
    B: { ...base, hand: { s: [66, -50] }, elb: [0.5, 1] },
    arr: [{ t: 'hand', o: [34, 22] }],
  })
}
{
  const pivot = [290, 40]
  const base = { hip: [180, 236], torso: -4, foot: [244, 292], knee: [0.3, -1], head: 4 }
  const stat = () => pad([140, 266], [222, 266], 16) + leg(170, 274) + tower(326, pivot, 190) + post([252, 196], [252, 300]) + pad([222, 200], [262, 198], 14)
  // braço com anilha (máquina articulada)
  const lever = (J) => arm(pivot, J.hand) + barbellSide([pivot[0] + (J.hand[0] - pivot[0]) * 0.32, pivot[1] + (J.hand[1] - pivot[1]) * 0.32], 21)
  add('puxada-articulada', {
    stat, heldBack: lever, held: grip, hl: ['back'],
    A: { ...base, hand: { s: [30, -76] }, elb: [0.3, 1] },
    B: { ...base, hand: { s: [30, 6] }, elb: [-0.8, 1] },
    arr: [{ p: [118, 90], q: [118, 170] }],
  })
}
{
  const pivot = [288, 280]
  const base = { hip: [160, 236], torso: 6, foot: [236, 292], knee: [0.3, -1] }
  add('remada-maquina', {
    stat: () => pad([120, 266], [202, 266], 16) + leg(150, 274) + weightStack(340, 170, 300) + post([204, 190], [204, 300]) + pad([200, 162], [200, 206], 20) + post([288, 280], [288, 300]),
    heldBack: (J) => arm(pivot, J.hand), held: grip, hl: ['back'],
    A: { ...base, hand: { s: [84, 12] }, elb: [0, 1] },
    B: { ...base, torso: 4, hand: { s: [30, 28] }, elb: [-1, 0.3] },
    arr: [{ p: [250, 130], q: [180, 100], b: -8 }],
  })
}
{
  const pivot = [96, 150]
  const base = { hip: [190, 238], torso: -2, foot: [248, 292], knee: [0.3, -1] }
  add('desenvolvimento-maquina', {
    stat: () => seatedUp() + tower(70, pivot, 190), heldBack: (J) => arm(pivot, J.hand), held: grip, hl: ['delt'],
    A: { ...base, hand: { s: [24, -10] }, elb: [-0.2, 1] },
    B: { ...base, hand: { s: [36, -74] }, elb: [0.3, 1] },
    arr: [{ t: 'hand', o: [48, 0] }],
  })
}
{
  const base = { hip: [190, 238], torso: 0, foot: [166, 292], foot2: [214, 292], kn: [[166, 256], [214, 256]] }
  const pads = (J) => J.arms.map((a, i) => {
    const s = i ? 1 : -1, c = [a.el[0] + s * 8, a.el[1] - 8]
    return capsule([190 + s * 62, 148], c, 9, F.C.eq) + capsule([c[0] - 4, c[1] - 12], [c[0] + 4, c[1] + 12], 18, F.C.eqLight) + pulley([190 + s * 62, 148], 10)
  }).join('')
  add('elevacao-lateral-maquina', {
    view: 'front',
    stat: () => weightStack(190, 60, 300, 70) + pad([190, 140], [190, 244], 62) + pad([145, 270], [235, 270], 18) + leg(160, 278) + leg(220, 278),
    held: pads, hl: ['delt'],
    A: { ...base, el: [[153, 206], [227, 206]], hand: [165, 238], hand2: [215, 238] },
    B: { ...base, el: [[119, 160], [261, 160]], hand: [118, 202], hand2: [262, 202] },
    arr: [{ p: [104, 232], q: [74, 160], b: -18 }, { p: [276, 232], q: [306, 160], b: 18 }],
  })
}
{
  const pivot = [262, 48]
  const base = { hip: [170, 236], torso: 8, foot: [236, 292], knee: [0.3, -1] }
  add('crucifixo-inverso-maquina', {
    stat: () => pad([130, 266], [212, 266], 16) + leg(160, 274) + tower(330, pivot, 180) + post([214, 190], [214, 300]) + pad([210, 164], [210, 208], 20),
    heldBack: (J) => arm(pivot, J.hand), held: (J) => capsule([J.hand[0], J.hand[1] - 13], [J.hand[0], J.hand[1] + 13], 9, F.C.eqPale), hl: ['rdelt'],
    A: { ...base, hand: { s: [84, 4] }, elb: [0, 1] },
    B: { ...base, hand: { s: [-52, 8] }, el: [[139, 175], [137, 174]] },
    arr: [{ p: [236, 94], q: [122, 94], b: -20 }],
  })
}
{
  const pivot = [210, 192]
  const base = { hip: [160, 236], torso: 12, foot: [250, 292], knee: [0.4, -1], el: [[210, 192]], elb2: [0.5, 1], head: -15 }
  add('rosca-scott-maquina', {
    stat: () => pad([183, 182], [225, 232], 18) + post([214, 226], [214, 300], 12) + pad([115, 266], [205, 266], 16) + leg(160, 274) + weightStack(314, 150, 300),
    held: (J) => arm(pivot, J.hand) + grip(J), hl: ['biceps'],
    A: { ...base, hand: [248, 214], hand2: [244, 212] },
    B: { ...base, hand: [198, 148], hand2: [194, 148] },
    arr: [{ t: 'hand', o: [26, -14], b: -26 }],
  })
}
{
  const pivot = [128, 168]
  const base = { hip: [190, 238], torso: 2, foot: [248, 292], knee: [0.3, -1] }
  add('triceps-maquina', {
    stat: () => seatedUp() + tower(82, pivot, 190), heldBack: (J) => arm(pivot, J.hand), held: grip, hl: ['triceps'],
    A: { ...base, hand: { s: [34, 36] }, elb: [-1, 0] },
    B: { ...base, hand: { s: [14, 83] }, elb: [-1, 0] },
    arr: [{ p: [290, 150], q: [290, 218] }],
  })
}
{
  const pivot = [348, 282]
  const pc = (J) => [J.hip[0] + 6, J.hip[1] - 22]
  add('hip-thrust-maquina', {
    stat: () => pad([30, 246], [125, 246], 16) + leg(50, 254) + leg(110, 254) + post([348, 282], [348, 300], 14),
    held: (J) => { const c = pc(J); return arm(pivot, c) + barbellSide([c[0] + (pivot[0] - c[0]) * 0.62, c[1] + (pivot[1] - c[1]) * 0.62], 24) + pad([c[0] - 24, c[1]], [c[0] + 20, c[1]], 20, F.C.eq) },
    hl: ['glute'],
    A: { hip: [176.2, 262.9], torso: -50, foot: [262, 292], knee: [0.3, -1], hand: { h: [-16, -22] }, hand2: { h: [-18, -22] }, elb: [0, 1] },
    B: { hip: [194, 214], torso: -90, foot: [262, 292], knee: [0.3, -1], hand: { h: [-16, -22] }, hand2: { h: [-18, -22] }, elb: [0, 1] },
    arr: [{ p: [196, 176], q: [196, 108] }],
  })
}

// ======================= PESOS LIVRES =======================
add('supino-reto-halteres', {
  stat: flatBench, held: (J) => dbs(J, 'horiz'), hl: ['chest'],
  A: { ...LYING, hand: { s: [10, -30] }, hand2: { s: [-22, -34] }, elb: [1, 0.4] },
  B: { ...LYING, hand: { s: [14, -83] }, hand2: { s: [-34, -76] }, elb: [-1, 0] },
  arr: [{ t: 'hand', o: [56, 0] }],
})
{
  const hip = [252, 208], t = -45
  const stat = () => bpad(hip, t, -14, 150) + pad([215, 240], [292, 240], 16) + leg(228, 248) + leg(282, 248) + post(tp(hip, t, 90), [tp(hip, t, 90)[0], 300])
  const base = { hip, torso: t, foot: [300, 292], knee: [0.3, -1] }
  add('supino-inclinado-barra', {
    stat: () => stat() + post([150, 70], [150, 300]) + barEnd([156, 76], 7), held: (J) => bb(J), hl: ['chest'],
    A: { ...base, hand: { t: [-10, 32] }, elb: [-0.3, 1] },
    B: { ...base, hand: { s: [8, -84] }, elb: [-1, 0] },
    arr: [{ t: 'hand', o: [48, 0] }],
  })
}
add('remada-curvada-halteres', {
  held: (J) => dbs(J, 'horiz'), hl: ['back'],
  A: { ...STAND, hip: [160, 185], torso: 46, hand: hang, hand2: { s: [24, 80] }, elb: [-1, 0.2], head: -20 },
  B: { ...STAND, hip: [160, 185], torso: 46, hand: { h: [50, 0] }, hand2: { h: [86, 8] }, elb: [-1, -0.5], head: -20 },
  arr: [{ p: [286, 250], q: [286, 180] }],
})
add('encolhimento-barra', {
  held: (J) => bb(J, 29), hl: ['trap'],
  A: { ...STAND, hand: { s: [26, 80] }, hand2: { s: [22, 78] }, elb: [-1, 0.2] },
  B: { ...STAND, shr: 15, hand: { s: [26, 66] }, hand2: { s: [22, 64] }, elb: [-1, 0.2] },
  arr: [{ t: 'hand', o: [54, 0] }],
})
add('rosca-direta-halteres', {
  held: (J) => dbs(J), hl: ['biceps'],
  A: { ...STAND, hand: { s: [18, 82] }, hand2: { s: [-20, 80] } },
  B: { ...STAND, hand: { s: [42, 24] }, hand2: { s: [64, 44] }, elb: [-1, 1] },
  arr: [{ p: [262, 170], q: [250, 90], b: -18 }],
})
add('triceps-testa-halteres', {
  stat: flatBench, held: (J) => dbs(J, 'vert'), hl: ['triceps'],
  A: { ...LYING, hand: { s: [8, -83] }, hand2: { s: [-18, -81] }, elb: [-1, 0] },
  B: { ...LYING, hand: { s: [-38, -40] }, hand2: { s: [-54, -30] }, elb: [0.3, -1] },
  arr: [{ t: 'hand', o: [48, -4], b: 20 }],
})
{
  const bar = (J) => [J.sh[0] + J.dir[0] * 10 - J.nrm[0] * 8, J.sh[1] + J.dir[1] * 10 - J.nrm[1] * 8]
  const onBack = { t: [10, -6] }
  // anilha atrás das costas, para não cobrir a cabeça
  const plateAt = (J) => [J.sh[0] - J.nrm[0] * 24, J.sh[1] - J.nrm[1] * 24]
  const base = { foot: [204, 292], foot2: [192, 292], knee: [1, 0], hand: onBack, hand2: onBack, elb: [-0.6, 0.8] }
  add('agachamento-smith', {
    stat: () => post([104, 300], [104, 30]) + post([104, 30], [190, 30]) + post([166, 30], [166, 300], 8) + post([88, 296], [190, 296], 8),
    heldBack: (J) => barbellSide(plateAt(J), 32), held: (J) => barEnd([166, bar(J)[1]], 9), hl: ['quad', 'glute'],
    A: { ...base, hip: [174, 171], torso: 0 },
    B: { ...base, hip: [156, 232], torso: 12, head: -10 },
    arr: [{ p: [250, 130], q: [250, 205] }],
  })
  add('afundo-barra', {
    heldBack: (J) => barbellSide(plateAt(J), 32), hl: ['quad', 'glute'],
    A: { hip: [172, 196], torso: 0, foot: [250, 291], knee: [1, -0.3], foot2: [78, 272], fa2: 55, knee2: [0.3, 1], hand: onBack, hand2: onBack, elb: [-0.6, 0.8] },
    B: { hip: [172, 232], torso: 0, foot: [250, 291], knee: [1, -0.3], foot2: [78, 272], fa2: 55, knee2: [0.3, 1], hand: onBack, hand2: onBack, elb: [-0.6, 0.8] },
    arr: [{ t: 'hip', o: [-62, 0] }],
  })
}
add('agachamento-goblet', {
  held: (J) => dumbbell([J.hand[0] + 6, J.hand[1] + 2], 'vert'), hl: ['quad', 'glute'],
  A: { ...STAND, hand: { t: [-18, 34] }, hand2: { t: [-18, 32] }, elb: [-0.2, 1] },
  B: { ...STAND, hip: [142, 236], torso: 22, hand: { t: [-18, 34] }, hand2: { t: [-18, 32] }, elb: [-0.2, 1], head: -14 },
  arr: [{ t: 'hip', o: [-56, 0] }],
})
add('cadeira-adutora', {
  view: 'front',
  stat: () => pad([140, 270], [240, 270], 18) + leg(160, 278) + leg(220, 278) + pad([190, 120], [190, 250], 78),
  held: (J) => {
    const k = (K, s) => capsule([K[0] + s * 17, K[1] - 22], [K[0] + s * 17, K[1] + 10], 14, F.C.eq)
    return k(J.legs[0].kn, 1) + k(J.legs[1].kn, -1)
  },
  hl: ['adductor', 'glute'],
  A: { hip: [190, 240], torso: 0, foot: [108, 292], foot2: [272, 292], kn: [[120, 256], [260, 256]], hand: [152, 226], hand2: [228, 226], elb: [-1, 0.5], elb2: [1, 0.5] },
  B: { hip: [190, 240], torso: 0, foot: [163, 292], foot2: [217, 292], kn: [[161, 253], [219, 253]], hand: [152, 226], hand2: [228, 226], elb: [-1, 0.5], elb2: [1, 0.5] },
  arr: [{ p: [84, 214], q: [140, 214] }, { p: [296, 214], q: [240, 214] }],
})
add('levantamento-terra-halteres', {
  held: (J) => dbs(J, 'horiz'), hl: ['back', 'glute'],
  A: { ...STAND, hip: [134, 235], torso: 50, hand: { s: [-6, 86] }, hand2: { s: [22, 80] }, elb: [-1, 0], head: -30 },
  B: { ...STAND, hip: [190, 168], torso: -3, hand: { s: [-2, 85] }, hand2: { s: [24, 80] }, elb: [-1, 0.2] },
  arr: [{ t: 'hip', o: [-56, 0] }],
})
add('panturrilha-em-pe-halteres', {
  held: (J) => dbs(J, 'horiz'), hl: ['calf'],
  A: { ...STAND, hip: [190, 168], hand: { s: [2, 85] }, hand2: { s: [-26, 80] }, elb: [-1, 0.2] },
  B: { ...STAND, hip: [190, 150], foot: [190, 274], foot2: [178, 274], fa: 52, hand: { s: [2, 85] }, hand2: { s: [-26, 80] }, elb: [-1, 0.2] },
  arr: [{ p: [252, 292], q: [252, 222] }],
})
add('crucifixo-inclinado-halteres', {
  view: 'front',
  stat: () => pad([190, 100], [190, 250], 74) + pad([140, 270], [240, 270], 18) + leg(160, 278) + leg(220, 278),
  held: (J) => dumbbell(J.hand, 'vert') + dumbbell(J.hand2, 'vert'), hl: ['chest'],
  A: { hip: [190, 238], torso: 0, foot: [158, 292], foot2: [222, 292], kn: [[160, 256], [220, 256]], hand: [86, 152], hand2: [294, 152], elb: [0, 1] },
  B: { hip: [190, 238], torso: 0, foot: [158, 292], foot2: [222, 292], kn: [[160, 256], [220, 256]], hand: [172, 84], hand2: [208, 84], elb: [-1, 0.2], elb2: [1, 0.2] },
  arr: [{ p: [82, 112], q: [136, 54], b: -20 }, { p: [298, 112], q: [244, 54], b: 20 }],
})
