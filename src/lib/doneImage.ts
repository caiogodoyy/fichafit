/** Imagem "Treino feito!" desenhada no aparelho (funciona offline) para enviar junto da mensagem. */
export async function buildDoneImage(dayName: string): Promise<File | null> {
  const size = 1080
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')
  if (!c) return null

  const brand = (px: number) => `800 ${px}px "Plus Jakarta Sans Variable", sans-serif`
  const logo = new Image()
  logo.src = `${import.meta.env.BASE_URL}logo-mark.png`
  await Promise.all([document.fonts.load(brand(100)), logo.decode().catch(() => {})])

  c.fillStyle = '#0f172a'
  c.fillRect(0, 0, size, size)
  c.fillStyle = 'rgba(16, 185, 129, 0.18)'
  c.beginPath()
  c.arc(size - 60, 60, 300, 0, Math.PI * 2)
  c.fill()

  // Check
  c.fillStyle = '#10b981'
  c.beginPath()
  c.arc(size / 2, 360, 150, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#ffffff'
  c.lineWidth = 34
  c.lineCap = c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(470, 362)
  c.lineTo(520, 412)
  c.lineTo(615, 312)
  c.stroke()

  c.textAlign = 'center'
  c.fillStyle = '#ffffff'
  c.font = brand(104)
  c.fillText('Treino feito!', size / 2, 660)
  c.fillStyle = '#94a3b8'
  c.font = '500 48px "Inter Variable", sans-serif'
  c.fillText(dayName, size / 2, 740)

  // Marca: monograma (quadrado navy) com cantos arredondados + nome
  c.font = brand(60)
  const ficha = c.measureText('Ficha').width
  const total = 116 + 24 + ficha + c.measureText('Fit').width
  const x = (size - total) / 2
  if (logo.naturalWidth) {
    c.save()
    c.beginPath()
    c.roundRect(x, 870, 116, 116, 28)
    c.clip()
    c.drawImage(logo, x, 870, 116, 116)
    c.restore()
    c.strokeStyle = 'rgba(255,255,255,0.18)'
    c.lineWidth = 2
    c.beginPath()
    c.roundRect(x, 870, 116, 116, 28)
    c.stroke()
  }
  c.textAlign = 'left'
  c.fillStyle = '#ffffff'
  c.fillText('Ficha', x + 140, 949)
  c.fillStyle = '#10b981'
  c.fillText('Fit', x + 140 + ficha, 949)

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  return blob && new File([blob], 'treino-feito.png', { type: 'image/png' })
}
