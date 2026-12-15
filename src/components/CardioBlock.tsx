import { ArrowLeftRight, Footprints, Plus, Trash2 } from 'lucide-react'
import { NumberInput } from './Field'
import { emptyCardio } from '../lib/plan'
import type { Cardio } from '../lib/types'

interface Props {
  cardio: Cardio
  locked: boolean
  showError?: boolean
  /** 'activity': só minutos (sem km) */
  kind?: 'cardio' | 'activity'
  onChange: (c: Cardio) => void
  /** Abre o seletor de tipo de cardio */
  onPickType: () => void
}

const fmtNum = (n: number) => n.toString().replace('.', ',')
const Icon = () => (
  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-emerald-900"><Footprints size={22} aria-hidden /></span>
)

export default function CardioBlock({ cardio, locked, showError, kind = 'cardio', onChange, onPickType }: Props) {
  const filled = cardio.type !== ''
  const activity = kind === 'activity'

  if (!filled) {
    if (locked) return null
    return (
      <button type="button" onClick={onPickType}
        className="mx-4 mb-3 flex min-h-11 w-[calc(100%-2rem)] items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-soft/25 py-3 text-[15px] font-semibold text-emerald-900 active:bg-emerald-soft/40">
        <Plus size={20} /> {activity ? 'Adicionar atividade' : 'Adicionar cardio'}
      </button>
    )
  }

  if (locked) {
    return (
      <section className="mx-4 mb-3 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-white p-3 shadow-sm">
        <Icon />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold">{cardio.type}</h3>
          <p className="text-[13px] tabular-nums text-slate-500">
            {[cardio.minutes != null && `${fmtNum(cardio.minutes)} min`, cardio.km != null && `${fmtNum(cardio.km)} km`].filter(Boolean).join(' · ')}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-4 mb-3 flex flex-col gap-3 rounded-2xl border border-emerald-300 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-2">
        <Icon />
        <button type="button" onClick={onPickType} aria-label={activity ? 'Trocar atividade' : 'Trocar cardio'} className="flex min-h-11 min-w-0 flex-1 items-center gap-1.5 text-left">
          <span className="truncate text-base font-semibold">{cardio.type}</span>
          <ArrowLeftRight size={16} className="shrink-0 text-slate-400" />
        </button>
        <button type="button" onClick={() => onChange(emptyCardio())} aria-label={activity ? 'Remover atividade' : 'Remover cardio'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-red-600 active:bg-red-50"><Trash2 size={20} /></button>
      </div>
      {showError && !cardio.minutes && !cardio.km && (
        <p role="alert" className="text-xs font-semibold text-red-600">{activity ? 'Informe o tempo (min) para salvar.' : 'Informe o tempo (min) ou a distância (km) para salvar.'}</p>
      )}
      <div className={`grid gap-2 ${activity ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-500">Min
          <NumberInput ariaLabel="Tempo em minutos" zeroEmpty value={cardio.minutes} step={5}
            onCommit={(v) => onChange({ ...cardio, minutes: v })} className="min-h-11 w-full text-sm font-semibold" />
        </label>
        {!activity && <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-500">Km
          <NumberInput ariaLabel="Distância em km" zeroEmpty value={cardio.km} step={0.5}
            onCommit={(v) => onChange({ ...cardio, km: v })} className="min-h-11 w-full text-sm font-semibold" />
        </label>}
      </div>
    </section>
  )
}
