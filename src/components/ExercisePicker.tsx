import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import Modal from './Modal'
import ExerciseThumb from './ExerciseThumb'
import { EXERCISES, MUSCLE_GROUPS, type Exercise, type MuscleGroup } from '../data/exercises'
import { newExercise, uid } from '../lib/plan'
import type { PlanExercise } from '../lib/types'

interface Props {
  onPick: (pe: PlanExercise) => void
  onClose: () => void
  title?: string
  submitLabel?: string
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function ExercisePicker({ onPick, onClose, title = 'Adicionar exercício', submitLabel = 'Adicionar' }: Props) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState<MuscleGroup | 'Todos'>('Todos')
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [cGroup, setCGroup] = useState<MuscleGroup>('Peito')
  const [tip, setTip] = useState('')
  const [uni, setUni] = useState(false)

  const list = useMemo<Exercise[]>(() => {
    const nq = norm(q)
    return EXERCISES.filter((e) => (group === 'Todos' || e.muscleGroup === group) && (!nq || norm(e.name).includes(nq)))
  }, [q, group])

  if (creating) {
    return (
      <Modal title="Criar exercício personalizado" onClose={onClose}>
        <form
          className="space-y-3 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            onPick(newExercise(`custom-${uid()}`, { name: name.trim(), group: cGroup, tip: tip.trim(), unilateral: uni || undefined }))
          }}
        >
          <label className="block text-xs font-bold">Nome
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoFocus required
              className="mt-1 w-full rounded-lg border border-navy-100 px-3 py-2 text-sm font-normal outline-none focus:border-emerald-brand" />
          </label>
          <label className="block text-xs font-bold">Grupamento
            <select value={cGroup} onChange={(e) => setCGroup(e.target.value as MuscleGroup)}
              className="mt-1 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm font-normal">
              {MUSCLE_GROUPS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label className="block text-xs font-bold">Dica curta (opcional)
            <input value={tip} onChange={(e) => setTip(e.target.value)} maxLength={120}
              className="mt-1 w-full rounded-lg border border-navy-100 px-3 py-2 text-sm font-normal outline-none focus:border-emerald-brand" />
          </label>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={uni} onChange={(e) => setUni(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
            Unilateral (um lado de cada vez)
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setCreating(false)} className="flex-1 rounded-xl border border-navy-100 py-2.5 text-sm font-bold">Voltar</button>
            <button type="submit" className="flex-1 rounded-xl bg-emerald-brand py-2.5 text-sm font-bold text-white">{submitLabel}</button>
          </div>
        </form>
      </Modal>
    )
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div className="sticky top-0 z-10 space-y-2 bg-white p-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-800/50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar exercício…" type="search"
            className="w-full rounded-lg border border-navy-100 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-brand" />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(['Todos', ...MUSCLE_GROUPS] as const).map((g) => (
            <button key={g} type="button" onClick={() => setGroup(g)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${group === g ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-900'}`}>{g}</button>
          ))}
        </div>
        <button type="button" onClick={() => setCreating(true)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-emerald-brand py-2 text-sm font-bold text-emerald-brand-dark">
          <Plus size={16} /> Criar exercício personalizado
        </button>
      </div>
      <ul>
        {list.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => onPick(newExercise(e.id))}
              className="flex w-full items-center gap-3 border-t border-navy-100 px-3 py-2 text-left active:bg-navy-50">
              <ExerciseThumb path={e.imagePath} alt={e.name} size={44} />
              <span className="min-w-0"><span className="block text-sm font-bold leading-tight">{e.name}</span>
                <span className="block text-[11px] text-emerald-brand-dark font-semibold">{e.muscleGroup}</span></span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="p-6 text-center text-sm text-navy-800/60">Nenhum exercício encontrado.</li>}
      </ul>
    </Modal>
  )
}
