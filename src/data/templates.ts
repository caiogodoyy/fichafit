import { emptyPlan, newExercise } from '../lib/plan'
import type { Plan } from '../lib/types'

type Row = [id: string, series: number, reps: string, rest: number]
interface DaySpec { title: string; rows: Row[] }

export interface Template {
  id: string
  name: string
  /** Ex.: "4x por semana" */
  frequency: string
  /** Divisão resumida */
  description: string
  /** Índice 0..6 (seg..dom); null/ausente = descanso */
  days: (DaySpec | null)[]
}

const d = (title: string, rows: Row[]): DaySpec => ({ title, rows })

// ---- Blocos reutilizáveis ----
const fullA = d('Corpo inteiro A', [
  ['agachamento-livre', 3, '8 - 10', 90], ['supino-reto-barra', 3, '8 - 10', 90], ['puxada-frontal', 3, '8 - 10', 75],
  ['desenvolvimento-halteres', 3, '8 - 10', 60], ['rosca-direta-barra', 2, '10 - 12', 45], ['triceps-pulley-corda', 2, '10 - 12', 45],
  ['abdominal-crunch', 3, '12 - 15', 45],
])
const fullB = d('Corpo inteiro B', [
  ['leg-press-45', 3, '10 - 12', 90], ['supino-inclinado-halteres', 3, '8 - 10', 75], ['remada-baixa-triangulo', 3, '8 - 10', 75],
  ['elevacao-lateral', 3, '10 - 12', 45], ['stiff-halteres', 3, '10 - 12', 75], ['rosca-martelo', 2, '10 - 12', 45],
  ['prancha-isometrica', 3, '30s', 45],
])
const full3A = d('Corpo inteiro A', [
  ['agachamento-livre', 4, '8 - 10', 120], ['supino-reto-barra', 4, '8 - 10', 90], ['remada-curvada-barra', 3, '8 - 10', 90],
  ['desenvolvimento-halteres', 3, '8 - 10', 75], ['abdominal-crunch', 3, '12 - 15', 45],
])
const full3B = d('Corpo inteiro B', [
  ['leg-press-45', 4, '10 - 12', 90], ['supino-inclinado-halteres', 3, '10 - 12', 75], ['puxada-frontal', 4, '8 - 10', 75],
  ['stiff-barra', 3, '8 - 10', 90], ['rosca-direta-barra', 3, '10 - 12', 60], ['triceps-pulley-corda', 3, '10 - 12', 60],
])
const full3C = d('Corpo inteiro C', [
  ['afundo-halteres', 3, '10 - 12', 75], ['crossover-polia', 3, '10 - 12', 60], ['remada-unilateral-halter', 3, '10 - 12', 60],
  ['elevacao-lateral', 3, '10 - 12', 45], ['mesa-flexora', 3, '10 - 12', 60], ['panturrilha-em-pe', 3, '12 - 15', 45],
  ['prancha-isometrica', 3, '45s', 45],
])

const upperA = d('Superior A', [
  ['supino-reto-barra', 4, '8 - 10', 90], ['remada-curvada-barra', 4, '8 - 10', 90], ['desenvolvimento-halteres', 3, '8 - 10', 75],
  ['puxada-frontal', 3, '10 - 12', 75], ['rosca-direta-barra', 3, '10 - 12', 60], ['triceps-pulley-corda', 3, '10 - 12', 60],
])
const lowerA = d('Inferior A', [
  ['agachamento-livre', 4, '8 - 10', 120], ['stiff-barra', 3, '8 - 10', 90], ['leg-press-45', 3, '10 - 12', 90],
  ['mesa-flexora', 3, '10 - 12', 60], ['panturrilha-em-pe', 4, '12 - 15', 45], ['abdominal-infra', 3, '12 - 15', 45],
])
const upperB = d('Superior B', [
  ['supino-inclinado-halteres', 4, '8 - 10', 75], ['remada-baixa-triangulo', 4, '8 - 10', 75], ['elevacao-lateral', 4, '12 - 15', 45],
  ['crossover-polia', 3, '10 - 12', 60], ['rosca-martelo', 3, '10 - 12', 60], ['triceps-testa-barra-w', 3, '10 - 12', 60],
])
const lowerB = d('Inferior B', [
  ['leg-press-45', 4, '10 - 12', 90], ['stiff-halteres', 3, '10 - 12', 75], ['cadeira-extensora', 3, '12 - 15', 60],
  ['cadeira-flexora', 3, '10 - 12', 60], ['hip-thrust', 3, '10 - 12', 90], ['panturrilha-sentado', 4, '12 - 15', 45],
])

const peitoTriceps = d('Peito & Tríceps', [
  ['supino-reto-barra', 4, '8 - 10', 90], ['supino-inclinado-halteres', 3, '8 - 10', 75], ['crucifixo-reto-halteres', 3, '10 - 12', 60],
  ['triceps-pulley-corda', 3, '10 - 12', 60], ['triceps-testa-barra-w', 3, '10 - 12', 60],
])
const costasBiceps = d('Costas & Bíceps', [
  ['puxada-frontal', 4, '8 - 10', 90], ['remada-curvada-barra', 3, '8 - 10', 90], ['remada-baixa-triangulo', 3, '10 - 12', 75],
  ['rosca-direta-barra', 3, '10 - 12', 60], ['rosca-martelo', 3, '10 - 12', 60],
])
const pernasOmbros = d('Pernas & Ombros', [
  ['agachamento-livre', 4, '8 - 10', 120], ['leg-press-45', 3, '10 - 12', 90], ['stiff-barra', 3, '8 - 10', 90],
  ['desenvolvimento-halteres', 3, '8 - 10', 75], ['elevacao-lateral', 3, '12 - 15', 45], ['panturrilha-em-pe', 3, '12 - 15', 45],
])
const pernas = d('Pernas', [
  ['agachamento-livre', 4, '8 - 10', 120], ['leg-press-45', 4, '10 - 12', 90], ['cadeira-extensora', 3, '12 - 15', 60],
  ['mesa-flexora', 3, '10 - 12', 60], ['stiff-barra', 3, '8 - 10', 90], ['panturrilha-em-pe', 4, '12 - 15', 45],
])
const ombrosAbdomen = d('Ombros & Abdômen', [
  ['desenvolvimento-militar-barra', 4, '8 - 10', 90], ['elevacao-lateral', 4, '12 - 15', 45], ['crucifixo-inverso', 3, '12 - 15', 45],
  ['encolhimento-halteres', 3, '10 - 12', 60], ['abdominal-crunch', 3, '12 - 15', 45], ['elevacao-de-pernas', 3, '12 - 15', 45],
])

const push = d('Empurrar (Push)', [
  ['supino-reto-barra', 4, '8 - 10', 90], ['supino-inclinado-halteres', 3, '8 - 10', 75], ['desenvolvimento-halteres', 3, '8 - 10', 75],
  ['elevacao-lateral', 3, '12 - 15', 45], ['triceps-pulley-corda', 3, '10 - 12', 60], ['triceps-testa-barra-w', 3, '10 - 12', 60],
])
const pull = d('Puxar (Pull)', [
  ['puxada-frontal', 4, '8 - 10', 90], ['remada-curvada-barra', 4, '8 - 10', 90], ['remada-baixa-triangulo', 3, '10 - 12', 75],
  ['face-pull', 3, '12 - 15', 45], ['rosca-direta-barra', 3, '10 - 12', 60], ['rosca-martelo', 3, '10 - 12', 60],
])
const legs = d('Pernas (Legs)', [
  ['agachamento-livre', 4, '8 - 10', 120], ['leg-press-45', 3, '10 - 12', 90], ['stiff-barra', 3, '8 - 10', 90],
  ['cadeira-extensora', 3, '12 - 15', 60], ['mesa-flexora', 3, '10 - 12', 60], ['panturrilha-em-pe', 4, '12 - 15', 45],
])
const pushB = d('Empurrar (Push) B', [
  ['desenvolvimento-militar-barra', 4, '8 - 10', 90], ['supino-inclinado-halteres', 4, '8 - 10', 75], ['peck-deck', 3, '12 - 15', 60],
  ['elevacao-lateral', 4, '12 - 15', 45], ['triceps-frances-halter', 3, '10 - 12', 60], ['triceps-pulley-corda', 3, '10 - 12', 60],
])
const pullB = d('Puxar (Pull) B', [
  ['barra-fixa', 4, '8 - 10', 90], ['remada-unilateral-halter', 3, '10 - 12', 60], ['pulldown-corda', 3, '10 - 12', 60],
  ['crucifixo-inverso', 3, '12 - 15', 45], ['rosca-scott', 3, '10 - 12', 60], ['rosca-alternada-halteres', 3, '10 - 12', 60],
])
const legsB = d('Pernas (Legs) B', [
  ['leg-press-45', 4, '10 - 12', 90], ['agachamento-hack', 3, '10 - 12', 90], ['stiff-halteres', 3, '10 - 12', 75],
  ['cadeira-flexora', 3, '10 - 12', 60], ['hip-thrust', 3, '10 - 12', 90], ['panturrilha-sentado', 4, '12 - 15', 45],
])

export const TEMPLATES: Template[] = [
  {
    id: 'full-body-2x', name: 'Full Body 2x (iniciante)', frequency: '2x por semana',
    description: 'Corpo inteiro em dois dias, ideal para começar',
    days: [fullA, null, null, fullB, null, null, null],
  },
  {
    id: 'full-body-3x', name: 'Full Body 3x', frequency: '3x por semana',
    description: 'Corpo inteiro, alternando exercícios (A, B, C)',
    days: [full3A, null, full3B, null, full3C, null, null],
  },
  {
    id: 'upper-lower-2x', name: 'Upper/Lower 2x', frequency: '4x por semana',
    description: 'Superior e inferior, cada um duas vezes',
    days: [upperA, lowerA, null, upperB, lowerB, null, null],
  },
  {
    id: 'abc', name: 'ABC', frequency: '3x por semana',
    description: 'Peito e tríceps · costas e bíceps · pernas e ombros',
    days: [peitoTriceps, null, costasBiceps, null, pernasOmbros, null, null],
  },
  {
    id: 'abcd', name: 'ABCD', frequency: '4x por semana',
    description: 'Peito e tríceps · costas e bíceps · pernas · ombros e abdômen',
    days: [peitoTriceps, costasBiceps, null, pernas, ombrosAbdomen, null, null],
  },
  {
    id: 'abcde', name: 'ABCDE', frequency: '5x por semana',
    description: 'Um grupamento por dia: peito, costas, pernas, ombros, braços',
    days: [
      d('Peito', [
        ['supino-reto-barra', 4, '8 - 10', 90], ['supino-inclinado-halteres', 4, '8 - 10', 75], ['crucifixo-reto-halteres', 3, '10 - 12', 60],
        ['crossover-polia', 3, '12 - 15', 60], ['peck-deck', 3, '12 - 15', 60],
      ]),
      d('Costas', [
        ['puxada-frontal', 4, '8 - 10', 90], ['remada-curvada-barra', 4, '8 - 10', 90], ['remada-baixa-triangulo', 3, '10 - 12', 75],
        ['remada-unilateral-halter', 3, '10 - 12', 60], ['pulldown-corda', 3, '10 - 12', 60],
      ]),
      pernas,
      d('Ombros', [
        ['desenvolvimento-militar-barra', 4, '8 - 10', 90], ['desenvolvimento-halteres', 3, '8 - 10', 75], ['elevacao-lateral', 4, '12 - 15', 45],
        ['elevacao-frontal', 3, '10 - 12', 45], ['crucifixo-inverso', 3, '12 - 15', 45], ['encolhimento-halteres', 3, '10 - 12', 60],
      ]),
      d('Braços & Abdômen', [
        ['rosca-direta-barra', 4, '8 - 10', 60], ['rosca-martelo', 3, '10 - 12', 60], ['triceps-testa-barra-w', 4, '8 - 10', 60],
        ['triceps-pulley-corda', 3, '10 - 12', 60], ['abdominal-crunch', 3, '12 - 15', 45], ['prancha-isometrica', 3, '45s', 45],
      ]),
      null, null,
    ],
  },
  {
    id: 'ppl-3x', name: 'Push/Pull/Legs 3x', frequency: '3x por semana',
    description: 'Empurrar · puxar · pernas, uma vez cada',
    days: [push, null, pull, null, legs, null, null],
  },
  {
    id: 'ppl-6x', name: 'Push/Pull/Legs 6x', frequency: '6x por semana',
    description: 'O ciclo Push, Pull, Legs duas vezes na semana',
    days: [push, pull, legs, pushB, pullB, legsB, null],
  },
  {
    id: 'pernas-gluteos', name: 'Pernas e Glúteos', frequency: '4x por semana',
    description: 'Foco em glúteos e pernas, com um dia de superiores',
    days: [
      d('Glúteos & Posteriores', [
        ['hip-thrust', 4, '10 - 12', 90], ['stiff-barra', 4, '8 - 10', 90], ['mesa-flexora', 3, '10 - 12', 60],
        ['abdutora', 3, '12 - 15', 45], ['gluteo-4-apoios-polia', 3, '10 - 12', 45],
      ]),
      d('Quadríceps & Panturrilha', [
        ['agachamento-livre', 4, '8 - 10', 90], ['leg-press-45', 4, '10 - 12', 90], ['cadeira-extensora', 3, '12 - 15', 60],
        ['afundo-halteres', 3, '10 - 12', 75], ['panturrilha-em-pe', 4, '12 - 15', 45],
      ]),
      null,
      d('Superiores & Abdômen', [
        ['puxada-frontal', 3, '10 - 12', 75], ['remada-baixa-triangulo', 3, '10 - 12', 75], ['supino-inclinado-halteres', 3, '10 - 12', 75],
        ['elevacao-lateral', 3, '12 - 15', 45], ['abdominal-crunch', 3, '12 - 15', 45], ['prancha-isometrica', 3, '45s', 45],
      ]),
      d('Glúteos & Abdômen', [
        ['agachamento-sumo', 4, '10 - 12', 90], ['agachamento-bulgaro', 3, '10 - 12', 75], ['elevacao-pelvica', 3, '12 - 15', 60],
        ['abdutora', 3, '12 - 15', 45], ['abdominal-infra', 3, '12 - 15', 45], ['elevacao-de-pernas', 3, '10 - 12', 45],
      ]),
      null, null,
    ],
  },
]

/** Monta uma ficha nova (cargas vazias, sem cardio) a partir do template. */
export function buildPlanFromTemplate(t: Template): Plan {
  const plan = emptyPlan()
  t.days.forEach((spec, i) => {
    if (!spec) return
    plan.days[i].title = spec.title
    plan.days[i].exercises = spec.rows.map(([id, series, reps, rest]) => newExercise(id, { series, reps, rest }))
  })
  return plan
}
