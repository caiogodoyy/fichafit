import { EXERCISE_BY_ID, type Exercise, type MuscleGroup, MUSCLE_GROUPS } from '../data/exercises'
import { CARDIO_TYPES } from '../data/cardio'
import { DAY_META, type Cardio, type Day, type Plan, type PlanExercise } from './types'

export const emptyCardio = (): Cardio => ({ type: '', minutes: null, km: null })
export const cardioLabel = (c: Cardio) =>
  [c.type, c.minutes != null && `${c.minutes} min`, c.km != null && `${c.km} km`].filter(Boolean).join(' · ')
export const hasCardio = (c: Cardio) => c.type !== ''

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)

export function newExercise(exId: string, partial: Partial<PlanExercise> = {}): PlanExercise {
  return { uid: uid(), exId, series: 3, reps: '8 - 12', rest: 60, load: null, prevLoad: null, done: false, ...partial }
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

const ex = (id: string, series: number, reps: string, rest: number, load: number | null) =>
  newExercise(id, { series, reps, rest, load })

export function emptyPlan(): Plan {
  return {
    v: 1,
    profile: { name: '', goal: '', week: '', frequency: '' },
    days: DAY_META.map((d) => ({ key: d.key, title: '', warmup: '', cardio: emptyCardio(), exercises: [] })),
    updatedAt: Date.now(),
  }
}

/** Ficha de exemplo (opcional, via menu). */
export function defaultPlan(): Plan {
  const days: Day[] = DAY_META.map((d) => ({
    key: d.key, title: '', warmup: '', cardio: emptyCardio(), exercises: [],
  }))
  const set = (i: number, p: Partial<Day>) => Object.assign(days[i], p)
  set(0, {
    title: 'Peito, Ombros & Tríceps', warmup: '5 min esteira',
    cardio: { type: 'Esteira', minutes: 20, km: null },
    exercises: [
      ex('supino-reto-barra', 4, '8 - 12', 90, 40), ex('supino-inclinado-halteres', 3, '10 - 12', 75, 16),
      ex('crossover-polia', 3, '12 - 15', 60, 15), ex('desenvolvimento-halteres', 3, '10 - 12', 75, 14),
      ex('elevacao-lateral', 3, '12 - 15', 45, 8), ex('triceps-pulley-corda', 3, '10 - 12', 60, 20),
    ],
  })
  set(1, {
    title: 'Costas & Bíceps', warmup: '5 min remo leve',
    exercises: [
      ex('puxada-frontal', 4, '8 - 12', 90, 45), ex('remada-baixa-triangulo', 3, '10 - 12', 75, 40),
      ex('remada-unilateral-halter', 3, '10 - 12', 60, 20), ex('rosca-direta-barra', 3, '10 - 12', 60, 25),
      ex('rosca-martelo', 3, '12', 45, 12),
    ],
  })
  set(2, {
    title: 'Quadríceps & Panturrilha', warmup: '5 min bike',
    exercises: [
      ex('agachamento-livre', 4, '8 - 10', 120, 60), ex('leg-press-45', 4, '10 - 12', 90, 160),
      ex('cadeira-extensora', 3, '12 - 15', 60, 40), ex('panturrilha-em-pe', 4, '15', 45, 50),
    ],
  })
  set(3, {
    title: 'Posteriores & Glúteos', warmup: '5 min bike',
    exercises: [
      ex('stiff-barra', 4, '8 - 12', 90, 40), ex('mesa-flexora', 3, '10 - 12', 60, 35),
      ex('hip-thrust', 4, '10 - 12', 90, 60), ex('abdutora', 3, '15', 45, 45),
    ],
  })
  set(4, {
    title: 'Ombros, Peito & Abdômen', warmup: '5 min esteira',
    exercises: [
      ex('desenvolvimento-militar-barra', 4, '8 - 10', 90, 30), ex('elevacao-lateral', 4, '12 - 15', 45, 8),
      ex('peck-deck', 3, '12 - 15', 60, 35), ex('abdominal-crunch', 3, '15 - 20', 45, null),
      ex('prancha-isometrica', 3, '45s', 45, null),
    ],
  })
  set(5, { cardio: { type: 'Caminhada', minutes: 40, km: null } }) // descanso ativo
  return {
    v: 1,
    profile: { name: 'Meu treino', goal: 'Hipertrofia', week: 'Semana 1', frequency: '5x por semana' },
    days,
    updatedAt: Date.now(),
  }
}

// ---------- Sanitização (dados vindos de link/arquivo são não confiáveis) ----------
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '')
const num = (v: unknown, fallback: number, min = 0, max = 100000) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
const numOrNull = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100000, Math.max(0, v)) : null)

function sanitizeCardio(raw: unknown): Cardio {
  const c = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const type = (CARDIO_TYPES as readonly string[]).includes(c.type as string) ? (c.type as string) : ''
  const pos = (v: unknown) => { const n = numOrNull(v); return n && n > 0 ? n : null }
  return { type, minutes: type ? pos(c.minutes) : null, km: type ? pos(c.km) : null }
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
      return [{
        uid: uid(), exId,
        name: x.name ? str(x.name, 80) : undefined,
        group,
        tip: x.tip ? str(x.tip, 160) : undefined,
        unilateral: x.unilateral === true ? true : undefined,
        series: Math.round(num(x.series, 3, 1, 99)),
        reps: str(x.reps, 20) || '10',
        rest: Math.round(num(x.rest, 60, 0, 3600)),
        load: numOrNull(x.load),
        prevLoad: numOrNull(x.prevLoad),
        done: x.done === true,
      }]
    })
    return {
      key: meta.key, title: str(dd.title, 80), warmup: str(dd.warmup, 60),
      cardio: sanitizeCardio(dd.cardio), exercises,
    }
  })
  return {
    v: 1,
    profile: { name: str(p.name, 60), goal: str(p.goal, 60), week: str(p.week, 40), frequency: str(p.frequency, 40) },
    days,
    updatedAt: num(r.updatedAt, Date.now(), 0, Number.MAX_SAFE_INTEGER),
  }
}

export const resetDay = (d: Day): Day => ({ ...d, exercises: d.exercises.map((e) => ({ ...e, done: false })) })

export const todayIndex = () => (new Date().getDay() + 6) % 7 // seg=0 … dom=6
