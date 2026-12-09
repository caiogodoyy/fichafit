import LZString from 'lz-string'
import { sanitizePlan } from './plan'
import type { Plan } from './types'

/** Estado compartilhável: sem marcações de "feito". */
const strip = (p: Plan): Plan => ({
  ...p,
  days: p.days.map((d) => ({ ...d, exercises: d.exercises.map((e) => ({ ...e, done: false })) })),
})

export function encodePlan(plan: Plan): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(strip(plan)))
}

export function decodePlan(encoded: string): Plan | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded)
    return json ? sanitizePlan(JSON.parse(json)) : null
  } catch {
    return null
  }
}

export function buildShareUrl(plan: Plan): string {
  const u = new URL(window.location.href)
  u.search = ''
  u.hash = ''
  u.searchParams.set('plan', encodePlan(plan))
  return u.toString()
}

/** Abre o compartilhamento nativo ou o WhatsApp direto. */
export async function shareToWhatsApp(plan: Plan): Promise<'native' | 'whatsapp' | 'cancelled'> {
  const url = buildShareUrl(plan)
  const text = `FichaFit — ${plan.profile.name || 'minha ficha de treino'}.\nAbra o link para importar a ficha:`
  if (navigator.share) {
    try {
      await navigator.share({ title: 'FichaFit', text, url })
      return 'native'
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled'
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener')
  return 'whatsapp'
}

export function readPlanFromLocation(): Plan | null {
  const q = new URLSearchParams(window.location.search).get('plan')
  return q ? decodePlan(q) : null
}

export function clearPlanFromLocation() {
  const u = new URL(window.location.href)
  u.searchParams.delete('plan')
  window.history.replaceState({}, '', u.pathname + u.search + u.hash)
}

/** Copia o link da ficha para a área de transferência. */
export async function copyShareLink(plan: Plan): Promise<boolean> {
  const url = buildShareUrl(plan)
  try {
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    // Fallback para contextos sem Clipboard API (HTTP, navegadores antigos)
    const ta = document.createElement('textarea')
    ta.value = url
    ta.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}
