import { ArrowLeftRight } from 'lucide-react'
import Modal from './Modal'
import { DAY_META, type Day } from '../lib/types'
import { dayHeading, hasCardio } from '../lib/plan'
import { cardioLabel } from '../lib/plan'

interface Props {
  days: Day[]
  fromIdx: number
  onPick: (toIdx: number) => void
  onClose: () => void
}

const heading = dayHeading
const summary = (d: Day) => {
  if (d.exercises.length > 0) {
    const sets = d.exercises.reduce((n, e) => n + e.series, 0)
    return `${d.exercises.length} ${d.exercises.length === 1 ? 'exercício' : 'exercícios'} · ${sets} ${sets === 1 ? 'série' : 'séries'}`
  }
  const extras = [d.cardio, d.activity].filter(hasCardio).map(cardioLabel)
  return extras.length ? extras.join(' + ') : 'Dia livre'
}

export default function DaySwapPicker({ days, fromIdx, onPick, onClose }: Props) {
  const from = days[fromIdx]
  return (
    <Modal title="Trocar dia com…" onClose={onClose} variant="center">
      <p className="px-4 text-[13px] text-slate-500">Inverte o treino de {DAY_META[fromIdx].short} ({heading(from).toUpperCase()}) com outro dia.</p>
      <ul className="flex flex-col gap-2 p-4">
        {DAY_META.map((m, i) => i !== fromIdx && (
          <li key={m.key}>
            <button type="button" onClick={() => onPick(i)}
              className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left active:bg-slate-100">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 bg-white text-[11px] font-bold ${
                days[i].exercises.length > 0 ? 'border-navy-900 text-navy-900' : (hasCardio(days[i].cardio) || hasCardio(days[i].activity)) ? 'border-emerald-300 text-emerald-900' : 'border-dashed border-slate-300 text-slate-400'}`}>{m.short}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{heading(days[i])}</span>
                <span className="block truncate text-[12px] text-slate-500">{summary(days[i])}</span>
              </span>
              <ArrowLeftRight size={16} className="shrink-0 text-slate-400" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
