import { ChevronRight } from 'lucide-react'
import Modal from './Modal'
import { DAY_META, type Day } from '../lib/types'
import { hasCardio } from '../lib/plan'

interface Props {
  days: Day[]
  fromIdx: number
  onPick: (toIdx: number) => void
  onClose: () => void
}

const summary = (d: Day) =>
  d.exercises.length > 0
    ? `${d.exercises.length} ${d.exercises.length === 1 ? 'exercício' : 'exercícios'}${d.title ? ` · ${d.title}` : ''}`
    : hasCardio(d.cardio) ? 'Descanso ativo' : 'Descanso'

export default function DaySwapPicker({ days, fromIdx, onPick, onClose }: Props) {
  return (
    <Modal title={`Trocar ${DAY_META[fromIdx].long} com…`} onClose={onClose}>
      <ul>
        {DAY_META.map((m, i) => i !== fromIdx && (
          <li key={m.key}>
            <button type="button" onClick={() => onPick(i)}
              className="flex w-full items-center gap-3 border-b border-navy-100 px-4 py-3 text-left active:bg-navy-50">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">{m.long}</span>
                <span className="mt-0.5 block truncate text-[11px] text-navy-800/65">{summary(days[i])}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-navy-800/40" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="px-4 py-3 text-[10px] text-navy-800/50">Todo o conteúdo dos dois dias (exercícios, grupamento, aquecimento e cardio) troca de lugar. Se o outro dia estiver vazio, o treino é movido para ele.</p>
    </Modal>
  )
}
