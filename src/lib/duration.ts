import { resolveExercise } from './plan'
import type { PlanExercise } from './types'

/** Padrões usados na estimativa (segundos). */
export const SET_SECONDS = 55            // série bilateral: posicionar + repetições
export const UNILATERAL_SET_SECONDS = 85 // unilateral: um lado + outro + troca (mais longa)
export const TRANSITION_SECONDS = 120    // ir ao aparelho, ajustar carga/banco, beber água

/** Estima a duração (min, arredondada de 5 em 5) pelos exercícios, séries e descansos. */
export function estimateMinutes(list: PlanExercise[]): number {
  if (list.length === 0) return 0
  let sec = 0
  list.forEach((pe, idx) => {
    const work = resolveExercise(pe).unilateral ? UNILATERAL_SET_SECONDS : SET_SECONDS
    const sets = Math.max(1, pe.series)
    sec += sets * work + TRANSITION_SECONDS
    // descanso após cada série, exceto a última do treino
    sec += (idx === list.length - 1 ? sets - 1 : sets) * (pe.biset ? 0 : Math.max(0, pe.rest))
  })
  return Math.max(5, Math.round(sec / 60 / 5) * 5)
}
