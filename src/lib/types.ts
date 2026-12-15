import type { MuscleGroup } from '../data/exercises'

export type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom'

export interface PlanExercise {
  uid: string
  /** id do catálogo ou `custom-…` */
  exId: string
  /** Somente para exercícios personalizados */
  name?: string
  group?: MuscleGroup
  tip?: string
  unilateral?: boolean
  series: number
  reps: string
  rest: number
  load: number | null
  prevLoad: number | null
  /** Séries já feitas hoje (não vai no link) */
  doneSets: number
  /** Bi-set: este exercício forma par com o PRÓXIMO da lista (só no aparelho, não vai no link) */
  biset?: true
}

export interface Cardio {
  type: string
  minutes: number | null
  km: number | null
}

export interface Day {
  key: DayKey
  /** Grupamento muscular exibido no título (ex.: "Peito, Ombros & Tríceps") */
  title: string
  warmup: string
  cardio: Cardio
  /** Atividade do dia (pilates, esporte…): mesma forma do cardio, mas sem km */
  activity: Cardio
  exercises: PlanExercise[]
}

export interface Profile {
  name: string
  goal: string
  week: string
  frequency: string
}

export interface Plan {
  v: 1
  profile: Profile
  days: Day[]
  updatedAt: number
}

export const DAY_META: { key: DayKey; short: string; long: string }[] = [
  { key: 'seg', short: 'Seg', long: 'Segunda-feira' },
  { key: 'ter', short: 'Ter', long: 'Terça-feira' },
  { key: 'qua', short: 'Qua', long: 'Quarta-feira' },
  { key: 'qui', short: 'Qui', long: 'Quinta-feira' },
  { key: 'sex', short: 'Sex', long: 'Sexta-feira' },
  { key: 'sab', short: 'Sáb', long: 'Sábado' },
  { key: 'dom', short: 'Dom', long: 'Domingo' },
]
