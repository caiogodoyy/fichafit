// Gera logo, favicon e ícones do PWA a partir de scripts/logo-source.jpeg
// (monograma F + check, quadrado, fundo navy). O próprio fundo vira o fundo dos ícones.
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'scripts/logo-source.jpeg')
const pub = (f) => path.join(root, 'public', f)
const asset = (f) => path.join(root, 'src/assets', f)

// Fundo do ícone = cor do canto da imagem (evita emenda visível)
const { data } = await sharp(src).extract({ left: 4, top: 4, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true })
const bg = { r: data[0], g: data[1], b: data[2], alpha: 1 }

const square = (size) => sharp(src).resize({ width: size, height: size })
await square(256).png({ compressionLevel: 9 }).toFile(asset('logo-mark.png'))
await square(512).png().toFile(pub('logo-mark.png'))

// O monograma ocupa ~45% da imagem: já cabe na área segura de ícones "maskable"
async function icon(size, file, scale = 1) {
  const inner = Math.round(size * scale)
  const buf = await square(inner).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: buf, gravity: 'center' }]).png().toFile(pub(file))
}
await icon(192, 'icon-192.png')
await icon(512, 'icon-512.png')
await icon(512, 'icon-maskable-512.png')
await icon(180, 'apple-touch-icon.png')
await icon(64, 'favicon.png')
await icon(32, 'favicon-32.png')
console.log('ícones gerados')
