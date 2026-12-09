// Biblioteca de desenho: boneco estilizado + equipamentos (SVG por código).
// Coordenadas de "mundo" (y para baixo). O build faz auto-enquadramento em 384x384.

export const C = {
  navy: '#0f2147', teal: '#0aa890', skin: '#e2e8f0', skinFar: '#b8c4d4', bg: '#f3f6fb',
  eq: '#64748b', eqLight: '#94a3b8', eqPale: '#cbd5e1', floor: '#d3dcea',
}
export const L = { torso: 76, ua: 46, fa: 42, th: 66, sh: 62 }
const W = { torso: 40, ua: 20, fa: 17, th: 28, sh: 21 }
const OUT = 4
const R_HEAD = 17

// ---------- bbox ----------
export let BB = []
export function resetBB() { BB = [] }
export function pt(x, y, r = 0) { BB.push([x, y, r]) }
export function bbox() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (const [x, y, r] of BB) {
    if (x !== null) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r) }
    if (y !== null) { y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r) }
  }
  return { x0, y0, x1, y1 }
}

const f = (n) => Math.round(n * 10) / 10
const rad = (d) => (d * Math.PI) / 180

// ---------- primitivas ----------
function line(a, b, w, color, cap = 'round') {
  return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="${cap}"/>`
}
function circle(c, r, fill, stroke = null, sw = 0) {
  return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`
}
/** cápsula com contorno navy */
export function capsule(a, b, w, fill, outline = C.navy) {
  pt(a[0], a[1], w / 2 + OUT); pt(b[0], b[1], w / 2 + OUT)
  return line(a, b, w + OUT * 2, outline) + line(a, b, w, fill)
}

// ---------- IK 2 ossos ----------
function ik(a, b, l1, l2, hint) {
  let dx = b[0] - a[0], dy = b[1] - a[1]
  let d = Math.hypot(dx, dy), clamped = false
  const max = l1 + l2 - 0.5
  if (d > max) { b = [a[0] + (dx / d) * max, a[1] + (dy / d) * max]; d = max; clamped = true; dx = b[0] - a[0]; dy = b[1] - a[1] }
  if (d < 1) d = 1
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const ux = dx / d, uy = dy / d, px = -uy, py = ux
  const c1 = [a[0] + ux * x + px * h, a[1] + uy * x + py * h]
  const c2 = [a[0] + ux * x - px * h, a[1] + uy * x - py * h]
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const s1 = (c1[0] - m[0]) * hint[0] + (c1[1] - m[1]) * hint[1]
  const s2 = (c2[0] - m[0]) * hint[0] + (c2[1] - m[1]) * hint[1]
  return { joint: s1 >= s2 ? c1 : c2, end: b, clamped }
}

// ---------- solve da pose ----------
// pose: { hip:[x,y], torso:deg (0=em pé, + inclina p/ frente(+x)), head:deg,
//   hand, hand2, foot, foot2 : [x,y] | {s:[dx,dy]} (rel. ombro) | {h:[dx,dy]} (rel. quadril)
//   elb, elb2, knee, knee2 : vetor-dica da dobra; fa, fa2: ângulo do pé (0 plano; + ponta p/ baixo)
//   straight:true => sem dica }
export function solve(p, view = 'side', tag = '') {
  const a = rad(p.torso || 0)
  const dir = [Math.sin(a), -Math.cos(a)]
  const nrm = [Math.cos(a), Math.sin(a)] // frente do corpo
  const hip = p.hip
  const tl = p.tl ?? 1
  const sh = [hip[0] + dir[0] * L.torso * tl, hip[1] + dir[1] * L.torso * tl]
  const ha = a + rad(p.head || 0)
  const hdir = [Math.sin(ha), -Math.cos(ha)]
  const hd = p.hd ?? 31
  const shr = p.shr || 0
  const head = [sh[0] + hdir[0] * hd, sh[1] + hdir[1] * hd + shr * 0.7]
  const warns = []
  const res = (t) => {
    if (Array.isArray(t)) return t
    if (t.s) return [sh[0] + t.s[0], sh[1] + t.s[1]]
    if (t.h) return [hip[0] + t.h[0], hip[1] + t.h[1]]
    if (t.t) return [sh[0] + dir[0] * t.t[0] + nrm[0] * t.t[1], sh[1] + dir[1] * t.t[0] + nrm[1] * t.t[1]]
    throw new Error('alvo inválido')
  }
  const J = { view, hip, sh, head, ha, dir, nrm, a, torso: p.torso || 0 }
  let rootsA, rootsL // [near, far]
  if (view === 'front') {
    const px = [Math.cos(a), Math.sin(a)]
    rootsA = [[sh[0] - px[0] * 25, sh[1] - px[1] * 25], [sh[0] + px[0] * 25, sh[1] + px[1] * 25]]
    rootsL = [[hip[0] - px[0] * 15, hip[1] - px[1] * 15], [hip[0] + px[0] * 15, hip[1] + px[1] * 15]]
    J.sL = rootsA[0]; J.sR = rootsA[1]; J.hL = rootsL[0]; J.hR = rootsL[1]
  } else {
    rootsA = [[sh[0], sh[1] - shr], [sh[0] - 2, sh[1] - 1 - shr]]
    rootsL = [hip, [hip[0] - 1, hip[1]]]
  }
  const hands = [p.hand, p.hand2 ?? p.hand]
  const feet = [p.foot, p.foot2 ?? (view === 'side' ? [p.foot[0] - 12, p.foot[1]] : p.foot)]
  const elb = [p.elb || [0, 1], p.elb2 || p.elb || [0, 1]]
  const knee = [p.knee || [1, 0], p.knee2 || p.knee || [1, 0]]
  const fa = [p.fa || 0, p.fa2 ?? p.fa ?? 0]
  J.arms = []; J.legs = []
  for (let i = 0; i < 2; i++) {
    let r
    if (p.el && p.el[i]) r = { joint: p.el[i], end: res(hands[i]) }
    else r = ik(rootsA[i], res(hands[i]), L.ua, L.fa, elb[i])
    if (r.clamped) warns.push(`${tag} braço ${i} alcance`)
    J.arms.push({ sh: rootsA[i], el: r.joint, wr: r.end })
    let q
    if (p.kn && p.kn[i]) q = { joint: p.kn[i], end: res(feet[i]) }
    else q = ik(rootsL[i], res(feet[i]), L.th, L.sh, knee[i])
    if (q.clamped) warns.push(`${tag} perna ${i} alcance`)
    const an = q.end
    let heel, toe
    if (view === 'front') {
      const sgn = i === 0 ? -1 : 1
      heel = [an[0], an[1] + 2]; toe = [an[0] + sgn * 17, an[1] + 5]
    } else {
      const fr = rad(fa[i])
      heel = [an[0] - Math.cos(fr) * 7, an[1] - Math.sin(fr) * 7]
      toe = [an[0] + Math.cos(fr) * 22, an[1] + Math.sin(fr) * 22]
    }
    J.legs.push({ hip: rootsL[i], kn: q.joint, an, heel, toe })
  }
  J.hand = J.arms[0].wr; J.hand2 = J.arms[1].wr
  J.foot = J.legs[0].an; J.foot2 = J.legs[1].an
  J.warns = warns
  J.plainLeg = p.plainLeg // índice da perna sem destaque (unilaterais)
  return J
}

// ---------- desenho do boneco ----------
export function drawFigure(J, hl = [], held = '') {
  const has = (k) => hl.includes(k)
  const out = []
  const front = J.view === 'front'
  const limb = (pts, widths, colors) => {
    let s = ''
    for (let i = 0; i < widths.length; i++) { pt(pts[i][0], pts[i][1], widths[i] / 2 + OUT); pt(pts[i + 1][0], pts[i + 1][1], widths[i] / 2 + OUT) }
    for (let i = 0; i < widths.length; i++) s += line(pts[i], pts[i + 1], widths[i] + OUT * 2, C.navy)
    for (let i = 0; i < widths.length; i++) s += line(pts[i], pts[i + 1], widths[i], colors[i])
    return s
  }
  const armSvg = (A, far) => {
    const base = far ? C.skinFar : C.skin
    const ua = has('biceps') || has('triceps') ? C.teal : base
    const fo = has('forearm') ? C.teal : base
    let s = limb([A.sh, A.el, A.wr], [W.ua, W.fa], [ua, fo])
    s += circle(A.wr, 9, far ? C.skinFar : C.skin, C.navy, OUT)
    if (has('delt') && !far) s += circle(A.sh, 12.5, C.teal, C.navy, 0)
    return s
  }
  const footSvg = (Lg, far) => {
    return line(Lg.heel, Lg.toe, 13 + OUT * 2, C.navy) + line(Lg.heel, Lg.toe, 13, far ? C.skinFar : C.skin)
  }
  const legSvg = (Lg, far) => {
    const base = far ? C.skinFar : C.skin
    const plain = J.legs[J.plainLeg] === Lg
    const th = !plain && (has('quad') || has('ham') || has('adductor')) ? C.teal : base
    const sh = !plain && has('calf') ? C.teal : base
    pt(Lg.toe[0], Lg.toe[1], 12); pt(Lg.heel[0], Lg.heel[1], 12)
    return footSvg(Lg, far) + limb([Lg.hip, Lg.kn, Lg.an], [W.th, W.sh], [th, sh])
  }
  // ordem: perna/braço distante, tronco, cabeça, perna/braço próximo
  if (!front) {
    out.push(legSvg(J.legs[1], true))
    out.push(armSvg(J.arms[1], true))
    out.push(torsoSvg(J, has))
    out.push(headSvg(J, front))
    out.push(legSvg(J.legs[0], false))
    out.push(held)
    out.push(armSvg(J.arms[0], false))
  } else {
    out.push(legSvg(J.legs[0], false)); out.push(legSvg(J.legs[1], false))
    out.push(torsoSvg(J, has))
    out.push(headSvg(J, front))
    out.push(held)
    out.push(armSvg(J.arms[0], false)); out.push(armSvg(J.arms[1], false))
  }
  return out.join('')
}

function torsoSvg(J, has) {
  const { hip, sh, nrm, dir } = J
  const at = (t, off) => [hip[0] + dir[0] * L.torso * t + nrm[0] * off, hip[1] + dir[1] * L.torso * t + nrm[1] * off]
  let s = ''
  if (J.view === 'front') {
    const px = [Math.cos(J.a), Math.sin(J.a)]
    const P = (c, k, d) => [c[0] + px[0] * k, c[1] + px[1] * k]
    const poly = [P(sh, -26), P(sh, 26), P(hip, 18), P(hip, -18)]
    const pts = poly.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')
    poly.forEach((p) => pt(p[0], p[1], 14))
    s += `<polygon points="${pts}" fill="${C.navy}" stroke="${C.navy}" stroke-width="22" stroke-linejoin="round"/>`
    s += `<polygon points="${pts}" fill="${C.skin}" stroke="${C.skin}" stroke-width="14" stroke-linejoin="round"/>`
    if (has('chest')) for (const k of [-12, 12]) s += circle([sh[0] + px[0] * k - dir[0] * 18, sh[1] + px[1] * k - dir[1] * 18], 12, C.teal)
    if (has('abs')) s += line(at(0.1, 0), at(0.55, 0), 18, C.teal)
    if (has('delt')) for (const k of [-26, 26]) s += circle(P(sh, k), 13, C.teal)
    if (has('trap')) s += line(P(sh, -12), P(sh, 12), 12, C.teal)
    if (has('back') || has('lats')) { s += line(at(0.35, -14), at(0.8, -4), 8, C.teal); }
    return s
  }
  s += capsule(hip, sh, W.torso, C.skin)
  if (has('chest')) s += line(at(0.62, 9), at(1.0, 8), 21, C.teal)
  if (has('abs')) s += line(at(0.08, 10), at(0.58, 10), 19, C.teal)
  if (has('back') || has('lats')) s += line(at(0.3, -9), at(0.95, -9), 20, C.teal)
  if (has('trap')) s += line(at(0.85, -8), at(1.12, -4), 20, C.teal)
  if (has('glute')) s += circle(at(0.0, -9), 16, C.teal)
  if (has('delt')) s += circle(sh, 13, C.teal)
  if (has('rdelt')) s += circle(sh, 13, C.teal)
  return s
}

let HID = 0
function headSvg(J, front) {
  const c = J.head, R = R_HEAD
  pt(c[0], c[1], R + OUT)
  const neck = line(J.sh, c, 14 + OUT * 2, C.navy) + line(J.sh, c, 14, C.skin)
  const id = `hc${HID++}`
  let sc
  if (front) sc = [c[0], c[1] + 8]
  else {
    const u = [Math.sin(J.ha), -Math.cos(J.ha)], n = [Math.cos(J.ha), Math.sin(J.ha)]
    sc = [c[0] + n[0] * 8 - u[0] * 5, c[1] + n[1] * 8 - u[1] * 5]
  }
  return neck + circle(c, R, C.navy, C.navy, OUT) +
    `<clipPath id="${id}"><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${R}"/></clipPath>` +
    `<circle cx="${f(sc[0])}" cy="${f(sc[1])}" r="${R}" fill="${C.skin}" clip-path="url(#${id})"/>`
}

// ---------- equipamento ----------
export function floor(y) {
  pt(null, y + 6, 0)
  return `<rect x="-1500" y="${y}" width="3000" height="40" fill="${C.floor}"/><line x1="-1500" y1="${y}" x2="3000" y2="${y}" stroke="${C.navy}" stroke-width="4"/>`
}
export const pad = (p, q, t = 16, fill = C.eqLight) => capsule(p, q, t, fill)
export const post = (p, q, w = 9, fill = C.eq) => capsule(p, q, w, fill)
export function barbellSide(c, r = 26) {
  pt(c[0], c[1], r + 2)
  return circle(c, r, C.navy) + circle(c, r - 8, '#1e3a73') + circle(c, 6, C.eqPale)
}
export function barbellFront(c, half = 78) {
  let s = ''
  pt(c[0] - half - 14, c[1] - 32, 4); pt(c[0] + half + 14, c[1] + 32, 4)
  s += line([c[0] - half - 10, c[1]], [c[0] + half + 10, c[1]], 9 + OUT * 2, C.navy) + line([c[0] - half - 10, c[1]], [c[0] + half + 10, c[1]], 9, C.eqPale)
  for (const sg of [-1, 1]) {
    for (const [o, h, wd] of [[half - 12, 32, 13], [half + 2, 26, 11]]) {
      s += `<rect x="${f(c[0] + sg * o - wd / 2)}" y="${f(c[1] - h)}" width="${wd}" height="${h * 2}" rx="4" fill="${C.navy}"/>`
    }
  }
  return s
}
/** halter: 'end' (círculo, visto pela ponta) | 'horiz' (cabo horizontal) | 'vert' */
export function dumbbell(c, mode = 'end') {
  pt(c[0], c[1], 20)
  if (mode === 'end') return circle(c, 15, C.navy) + circle(c, 6, C.eqPale)
  if (mode === 'vert') {
    return line([c[0], c[1] - 18], [c[0], c[1] + 18], 8 + OUT, C.navy) + line([c[0], c[1] - 18], [c[0], c[1] + 18], 6, C.eqPale) +
      `<rect x="${f(c[0] - 14)}" y="${f(c[1] - 26)}" width="28" height="12" rx="4" fill="${C.navy}"/><rect x="${f(c[0] - 14)}" y="${f(c[1] + 14)}" width="28" height="12" rx="4" fill="${C.navy}"/>`
  }
  return line([c[0] - 18, c[1]], [c[0] + 18, c[1]], 8 + OUT, C.navy) + line([c[0] - 18, c[1]], [c[0] + 18, c[1]], 6, C.eqPale) +
    `<rect x="${f(c[0] - 26)}" y="${f(c[1] - 14)}" width="12" height="28" rx="4" fill="${C.navy}"/><rect x="${f(c[0] + 14)}" y="${f(c[1] - 14)}" width="12" height="28" rx="4" fill="${C.navy}"/>`
}
export function kettle(c) { return dumbbell(c, 'end') }
export function pulley(c, r = 12) { pt(c[0], c[1], r + 3); return circle(c, r, C.eq, C.navy, 4) + circle(c, 3.5, C.eqPale) }
export function cable(p, q) {
  pt(p[0], p[1], 3); pt(q[0], q[1], 3)
  return line(p, q, 4, C.eq)
}
/** barra reta ao longo do eixo x (alça de polia, barra fixa de lado) */
export function handle(c, len = 40, vertical = false) {
  pt(c[0], c[1], len / 2)
  return vertical ? capsule([c[0], c[1] - len / 2], [c[0], c[1] + len / 2], 8, C.eqPale) : capsule([c[0] - len / 2, c[1]], [c[0] + len / 2, c[1]], 8, C.eqPale)
}
export function weightStack(x, y0, y1, w = 46) {
  pt(x - w / 2, y0, 4); pt(x + w / 2, y1, 4)
  let s = `<rect x="${f(x - w / 2)}" y="${y0}" width="${w}" height="${y1 - y0}" rx="5" fill="${C.eqLight}" stroke="${C.navy}" stroke-width="4"/>`
  for (let y = y0 + 16; y < y1 - 6; y += 16) s += `<line x1="${f(x - w / 2 + 3)}" y1="${y}" x2="${f(x + w / 2 - 3)}" y2="${y}" stroke="${C.navy}" stroke-width="3"/>`
  return s
}
export function box(x0, y0, x1, y1, fill = C.eqLight) {
  pt(x0, y0, 3); pt(x1, y1, 3)
  return `<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" rx="6" fill="${fill}" stroke="${C.navy}" stroke-width="4"/>`
}
export function plateDisc(c, r = 20) { return barbellSide(c, r) }

// ---------- seta ----------
export function arrow(p, q, bulge = 0, color = C.teal) {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2
  const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1
  const c = [mx + (-dy / d) * bulge, my + (dx / d) * bulge]
  // tangente final
  let tx = q[0] - c[0], ty = q[1] - c[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl
  const hl = 22, hw = 15
  const base = [q[0] - tx * hl, q[1] - ty * hl]
  const l1 = [base[0] - ty * hw, base[1] + tx * hw], l2 = [base[0] + ty * hw, base[1] - tx * hw]
  pt(p[0], p[1], 8); pt(q[0], q[1], 8); pt(c[0], c[1], 2)
  const path = `M ${f(p[0])} ${f(p[1])} Q ${f(c[0])} ${f(c[1])} ${f(base[0])} ${f(base[1])}`
  const head = `${f(q[0])},${f(q[1])} ${f(l1[0])},${f(l1[1])} ${f(l2[0])},${f(l2[1])}`
  return `<path d="${path}" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity="0.9"/>` +
    `<polygon points="${head}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round" opacity="0.9"/>` +
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>` +
    `<polygon points="${head}" fill="${color}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`
}

export function barEnd(c, r = 10) { pt(c[0], c[1], r + 3); return circle(c, r, C.eqPale, C.navy, 4) }

/** pegador triângulo: base na mão c, vértice virado para o ponto de ancoragem (cabo ou barra) */
export function triGrip(c, anchor, len = 30, half = 19) {
  const dx = anchor[0] - c[0], dy = anchor[1] - c[1], d = Math.hypot(dx, dy) || 1
  const ux = dx / d, uy = dy / d
  const apex = [c[0] + ux * len, c[1] + uy * len]
  const b1 = [c[0] - uy * half, c[1] + ux * half], b2 = [c[0] + uy * half, c[1] - ux * half]
  pt(apex[0], apex[1], 6); pt(b1[0], b1[1], 8); pt(b2[0], b2[1], 8)
  const sides = [[b1, b2], [b1, apex], [b2, apex]]
  return sides.map(([p, q]) => line(p, q, 7 + OUT * 2, C.navy)).join('') + sides.map(([p, q]) => line(p, q, 7, C.eqPale)).join('')
}
