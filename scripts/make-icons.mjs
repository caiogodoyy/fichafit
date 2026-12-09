// Gera logo, favicon e ícones do PWA a partir de scripts/logo-source.jpeg
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'scripts/logo-source.jpeg')
const pub = (f) => path.join(root, 'public', f)
const asset = (f) => path.join(root, 'src/assets', f)
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 }

// Região do símbolo (haltere + F) na imagem original (~1930px)
const meta = await sharp(src).metadata()
const k = meta.width / 1930
const mark = { left: Math.round(560 * k), top: Math.round(505 * k), width: Math.round(810 * k), height: Math.round(560 * k) }
// Logo completa (símbolo + wordmark)
const full = { left: Math.round(500 * k), top: Math.round(505 * k), width: Math.round(930 * k), height: Math.round(960 * k) }

const crop = (r) => sharp(src).extract(r)

await crop(mark).resize({ width: 240 }).png({ compressionLevel: 9 }).toFile(asset('logo-mark.png'))
await crop(full).resize({ width: 640 }).png().toFile(asset('logo-full.png'))
await crop(mark).resize({ width: 512 }).png().toFile(pub('logo-mark.png'))

async function icon(size, file, padRatio) {
  const inner = Math.round(size * (1 - padRatio * 2))
  const buf = await crop(mark).resize({ width: inner, height: inner, fit: 'contain', background: WHITE }).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: WHITE } })
    .composite([{ input: buf, gravity: 'center' }]).png().toFile(pub(file))
}
await icon(192, 'icon-192.png', 0.08)
await icon(512, 'icon-512.png', 0.08)
await icon(512, 'icon-maskable-512.png', 0.18) // área segura para máscara
await icon(180, 'apple-touch-icon.png', 0.1)
await icon(64, 'favicon.png', 0.02)
await icon(32, 'favicon-32.png', 0.02)
console.log('ícones gerados')
