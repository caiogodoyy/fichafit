import { emptyPlan, sanitizePlan } from './plan'
import type { Plan } from './types'

const KEY = 'fichafit:plan:v1'

export function loadPlan(): Plan {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = sanitizePlan(JSON.parse(raw))
      if (p) return p
    }
  } catch { /* ignora */ }
  return emptyPlan()
}

export function savePlan(plan: Plan) {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan))
  } catch { /* cota cheia / modo privado */ }
}

/** Pede armazenamento persistente para o navegador não limpar os dados. */
export async function requestPersistence() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist()
    }
  } catch { /* ignora */ }
}
