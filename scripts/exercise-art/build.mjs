// Uso: node scripts/exercise-art/build.mjs [slug ...]
// Gera public/exercises/<slug>.png (384x384) a partir das poses em poses.mjs.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as F from './figure.mjs'
import { EXERCISES } from './poses.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(here, '../../public/exercises')
const SIZE = 384, MARGIN = 22, GHOST = 0.3

export function renderSvg(slug, def) {
  F.resetBB()
  const view = def.view || 'side'
  const fy = def.floor ?? 300
  const JA = def.A ? F.solve(def.A, view, `${slug}:A`) : null
  const JB = F.solve(def.B, view, `${slug}:B`)
  const warns = [...(JA?.warns || []), ...JB.warns]
  const hl = def.hl || []
  const phase = (J, ph) => F.drawFigure(J, hl, def.held ? def.held(J, ph) : '')
  let body = ''
  if (def.floor !== null) body += F.floor(fy)
  if (def.stat) body += def.stat()
  if (JA) body += `<g opacity="${GHOST}">${def.statGhost ? '' : ''}${def.heldBack ? def.heldBack(JA, 'A') : ''}${phase(JA, 'A')}</g>`
  body += (def.heldBack ? def.heldBack(JB, 'B') : '') + phase(JB, 'B')
  for (const a of def.arr || []) {
    let p, q
    if (a.p) { p = a.p; q = a.q } else {
      const o = a.o || [0, 0]
      const pa = JA[a.t] || JA.hand, pb = JB[a.t] || JB.hand
      p = [pa[0] + o[0], pa[1] + o[1]]; q = [pb[0] + o[0], pb[1] + o[1]]
    }
    // comprimento mínimo
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (d < 64) {
      const ux = (q[0] - p[0]) / (d || 1), uy = (q[1] - p[1]) / (d || 1), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      p = [m[0] - ux * 32, m[1] - uy * 32]; q = [m[0] + ux * 32, m[1] + uy * 32]
    }
    body += F.arrow(p, q, a.b ?? 0)
  }
  const bb = F.bbox()
  const w = bb.x1 - bb.x0, h = bb.y1 - bb.y0
  let s = Math.min((SIZE - 2 * MARGIN) / w, (SIZE - 2 * MARGIN) / h, 1.5)
  const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2
  const tx = SIZE / 2 - cx * s, ty = SIZE / 2 - cy * s
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"><rect width="${SIZE}" height="${SIZE}" fill="${F.C.bg}"/><g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})">${body}</g></svg>`
  return { svg, warns, scale: s }
}

const args = process.argv.slice(2)
const keepSvg = args.includes('--svg')
const slugs = args.filter((a) => !a.startsWith('--'))
const todo = slugs.length ? slugs : Object.keys(EXERCISES)
fs.mkdirSync(outDir, { recursive: true })
let n = 0
for (const slug of todo) {
  const def = EXERCISES[slug]
  if (!def) { console.error('slug desconhecido:', slug); continue }
  const { svg, warns, scale } = renderSvg(slug, def)
  warns.forEach((w) => console.warn('AVISO', w))
  if (keepSvg) fs.writeFileSync(`/tmp/${slug}.svg`, svg)
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(outDir, `${slug}.png`))
  n++
}
console.log(`ok: ${n} imagem(ns) em ${outDir}`)
