import { EXERCISE_BY_ID, type Exercise, type MuscleGroup, MUSCLE_GROUPS } from '../data/exercises'
import { ACTIVITY_TYPES, CARDIO_TYPES } from '../data/cardio'
import { DAY_META, type Cardio, type Day, type Plan, type PlanExercise } from './types'

export const emptyCardio = (): Cardio => ({ type: '', minutes: null, km: null })
export const cardioLabel = (c: Cardio) =>
  [c.type, c.minutes != null && `${c.minutes} min`, c.km != null && `${c.km} km`].filter(Boolean).join(' · ')
export const hasCardio = (c: Cardio) => c.type !== ''

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)

export function newExercise(exId: string, partial: Partial<PlanExercise> = {}): PlanExercise {
  return { uid: uid(), exId, series: 3, reps: '8 - 10', rest: 60, load: null, prevLoad: null, doneSets: 0, ...partial }
}

/** Resolve os dados de exibição (catálogo ou personalizado). */
export function resolveExercise(pe: PlanExercise): Exercise {
  const cat = EXERCISE_BY_ID[pe.exId]
  if (cat) return cat
  return {
    id: pe.exId,
    name: pe.name || 'Exercício',
    muscleGroup: pe.group ?? 'Abdômen',
    tip: pe.tip ?? '',
    unilateral: pe.unilateral === true,
    imagePath: '',
    custom: true,
  }
}

export function emptyPlan(): Plan {
  return {
    v: 1,
    profile: { name: '', goal: '', week: '', frequency: '' },
    days: DAY_META.map((d) => ({ key: d.key, title: '', warmup: '', cardio: emptyCardio(), activity: emptyCardio(), exercises: [] })),
    updatedAt: Date.now(),
  }
}

// ---------- Sanitização (dados vindos de link/arquivo são não confiáveis) ----------
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '')
const num = (v: unknown, fallback: number, min = 0, max = 100000) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
const numOrNull = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100000, Math.max(0, v)) : null)

function sanitizeCardio(raw: unknown, kind: 'cardio' | 'activity' = 'cardio'): Cardio {
  const c = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const list: readonly string[] = kind === 'cardio' ? CARDIO_TYPES : ACTIVITY_TYPES
  const type = list.includes(c.type as string) ? (c.type as string) : ''
  const pos = (v: unknown) => { const n = numOrNull(v); return n && n > 0 ? n : null }
  return { type, minutes: type ? pos(c.minutes) : null, km: type && kind === 'cardio' ? pos(c.km) : null }
}

/** Natação já foi um tipo de cardio: passa para a atividade (se esta estiver livre). */
export function splitCardio(cardio: Cardio, activity: Cardio): { cardio: Cardio; activity: Cardio } {
  if (cardio.type === 'Natação' && !hasCardio(activity)) return { cardio: emptyCardio(), activity: { type: 'Natação', minutes: cardio.minutes, km: null } }
  return { cardio, activity }
}

export function sanitizePlan(raw: unknown): Plan | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (!Array.isArray(r.days)) return null
  const p = (r.profile ?? {}) as Record<string, unknown>
  const days: Day[] = DAY_META.map((meta, i) => {
    const d = (r.days as unknown[])[i]
    const dd = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>
    const list = Array.isArray(dd.exercises) ? dd.exercises.slice(0, 60) : []
    const exercises: PlanExercise[] = list.flatMap((e): PlanExercise[] => {
      if (!e || typeof e !== 'object') return []
      const x = e as Record<string, unknown>
      const exId = str(x.exId, 80)
      if (!exId) return []
      const group = MUSCLE_GROUPS.includes(x.group as MuscleGroup) ? (x.group as MuscleGroup) : undefined
      const series = Math.round(num(x.series, 3, 1, 99))
      // `done: true` é o formato antigo (check único): vale como todas as séries feitas
      const doneSets = typeof x.doneSets === 'number' ? Math.round(num(x.doneSets, 0, 0, series)) : x.done === true ? series : 0
      return [{
        uid: uid(), exId,
        name: x.name ? str(x.name, 80) : undefined,
        group,
        tip: x.tip ? str(x.tip, 160) : undefined,
        unilateral: x.unilateral === true ? true : undefined,
        series,
        reps: str(x.reps, 20) || '10',
        rest: Math.round(num(x.rest, 60, 0, 3600)),
        load: numOrNull(x.load),
        prevLoad: numOrNull(x.prevLoad),
        doneSets,
        biset: x.biset === true ? true : undefined,
      }]
    }).map((e, i, all) => (e.biset && (i === all.length - 1 || all[i - 1]?.biset) ? { ...e, biset: undefined } : e))
    return {
      key: meta.key, title: str(dd.title, 80), warmup: str(dd.warmup, 60),
      ...splitCardio(sanitizeCardio(dd.cardio), sanitizeCardio(dd.activity, 'activity')), exercises,
    }
  })
  return {
    v: 1,
    profile: { name: str(p.name, 60), goal: str(p.goal, 60), week: str(p.week, 40), frequency: str(p.frequency, 40) },
    days,
    updatedAt: num(r.updatedAt, Date.now(), 0, Number.MAX_SAFE_INTEGER),
  }
}

/** Título do dia, gerado pelos grupos musculares dos exercícios. A ordem das regras importa. */
export function dayTitle(exercises: PlanExercise[]): string {
  if (!exercises.length) return ''
  const groups = new Set(exercises.map((e) => resolveExercise(e).muscleGroup))
  const has = (...list: MuscleGroup[]) => list.some((g) => groups.has(g))
  const legs = has('Quadríceps', 'Posteriores', 'Glúteos')
  const torso = has('Peito', 'Costas')
  const push = has('Peito', 'Tríceps')
  const pull = has('Costas', 'Bíceps')
  if (legs) return torso ? 'FULL BODY' : 'INFERIOR'
  if (!torso && has('Bíceps') && has('Tríceps')) return 'BRAÇOS'
  if (push && pull) return 'SUPERIOR'
  if (pull) return 'PULL'
  if (push) return 'PUSH'
  if (has('Ombros')) return 'OMBROS'
  return 'CORE' // só abdômen e/ou panturrilha
}

/** Título do dia: grupo do treino e/ou atividade. Ex.: SUPERIOR E PILATES, PILATES E CARDIO, PILATES, CARDIO, DESCANSO. */
export function dayHeading(d: Day): string {
  const group = dayTitle(d.exercises)
  const act = hasCardio(d.activity) ? d.activity.type.toUpperCase() : ''
  if (group) return act ? `${group} E ${act}` : group
  if (act) return hasCardio(d.cardio) ? `${act} E CARDIO` : act
  return hasCardio(d.cardio) ? 'CARDIO' : 'DESCANSO'
}

/** Depois de mover/remover: desfaz o bi-set cujo par deixou de ser o próximo da lista. */
export const keepPairs = (before: PlanExercise[], after: PlanExercise[]): PlanExercise[] =>
  after.map((e, i) => {
    if (!e.biset) return e
    const old = before[before.findIndex((b) => b.uid === e.uid) + 1]
    return old && old.uid === after[i + 1]?.uid ? e : { ...e, biset: undefined }
  })
export const isExerciseDone = (e: PlanExercise) => e.doneSets >= e.series
export const hasProgress = (d: Day) => d.exercises.some((e) => e.doneSets > 0)
/** Treino concluído: todas as séries de todos os exercícios e o cardio (se houver). */
export const dayComplete = (d: Day) =>
  d.exercises.length > 0 && d.exercises.every(isExerciseDone)
export const resetDay = (d: Day): Day => ({ ...d, exercises: d.exercises.map((e) => ({ ...e, doneSets: 0 })) })

export const todayIndex = () => (new Date().getDay() + 6) % 7 // seg=0 … dom=6
