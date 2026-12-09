import LZString from 'lz-string'
import { sanitizePlan } from './plan'
import { decodeCompact, encodeCompact } from './codec'
import type { Plan } from './types'

/** Link atual: formato compacto (?p=). */
export const encodePlan = (plan: Plan): string => encodeCompact(plan)

/** Aceita o formato compacto e o antigo (lz-string, ?plan=). */
export function decodePlan(encoded: string, legacy = false): Plan | null {
  if (!legacy) return decodeCompact(encoded)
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
  u.searchParams.set('p', encodePlan(plan))
  return u.toString()
}

/** Abre o WhatsApp com o texto pronto; o usuário escolhe o contato. */
const sendToWhatsApp = (text: string) => {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
}

/** Aviso de treino concluído: imagem + texto curto. Sem suporte a arquivos (ex.: desktop), vai só o texto. */
export async function shareWorkoutDone(image: File | null) {
  const text = 'Treino do dia feito! 💪'
  if (image && navigator.canShare?.({ files: [image] })) {
    try {
      await navigator.share({ files: [image], text })
      return
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return
    }
  }
  sendToWhatsApp(text)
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
  sendToWhatsApp(`${text}\n${url}`)
  return 'whatsapp'
}

function readPlanFromParams(params: URLSearchParams): Plan | null {
  const p = params.get('p')
  if (p) return decodePlan(p)
  const legacy = params.get('plan')
  return legacy ? decodePlan(legacy, true) : null
}

export const readPlanFromLocation = () => readPlanFromParams(new URLSearchParams(window.location.search))

/** Lê a ficha de um texto colado: o link sozinho ou a mensagem inteira do WhatsApp. */
export function readPlanFromText(text: string): Plan | null {
  const url = text.match(/https?:\/\/\S+/)?.[0]
  if (!url) return null
  try {
    return readPlanFromParams(new URL(url).searchParams)
  } catch {
    return null
  }
}

export function clearPlanFromLocation() {
  const u = new URL(window.location.href)
  u.searchParams.delete('p')
  u.searchParams.delete('plan')
  window.history.replaceState({}, '', u.pathname + u.search + u.hash)
}
