import { ArrowLeftRight, Check, GripVertical, Trash2 } from 'lucide-react'
import type { PlanExercise } from '../lib/types'
import { isExerciseDone, resolveExercise } from '../lib/plan'
import ExerciseThumb from './ExerciseThumb'
import LoadPick from './LoadPick'
import { useDragReorder } from './useDragReorder'
import { REPS_OPTIONS, REST_OPTIONS, SERIES_OPTIONS } from '../data/options'

interface Props {
  exercises: PlanExercise[]
  locked: boolean
  onChange: (uid: string, patch: Partial<PlanExercise>) => void
  onLoadChange: (uid: string, load: number | null) => void
  onMove: (from: number, to: number) => void
  onReplace: (uid: string) => void
  onRemove: (uid: string) => void
  onZoom: (pe: PlanExercise) => void
  onTimer: (seconds: number, name: string) => void
}

/** Dropdown; se o valor atual não estiver na lista (ex.: ficha importada), ele é incluído. */
function Pick<T extends string | number>({ value, options, onPick, label, suffix = '' }: {
  value: T; options: readonly T[]; onPick: (v: string) => void; label: string; suffix?: string
}) {
  const list = options.includes(value) ? options : [...options, value]
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-medium text-slate-500">{label}</span>
      <select value={String(value)} onChange={(e) => onPick(e.target.value)}
        className="min-h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-100 px-1 text-center text-xs font-semibold tabular-nums outline-none focus:border-emerald-brand">
        {list.map((o) => <option key={String(o)} value={String(o)}>{o}{suffix}</option>)}
      </select>
    </label>
  )
}

const fmtKg = (n: number) => (Number.isInteger(n) ? String(n) : n.toString().replace('.', ','))
const RING = 2 * Math.PI * 19

/** Anel de progresso das séries: vazio, parcial (n/total) ou concluído (check). */
function Ring({ done, total }: { done: number; total: number }) {
  if (done >= total) {
    return <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-brand text-white"><Check size={22} strokeWidth={3} /></span>
  }
  return (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center text-[12px] font-semibold tabular-nums text-slate-500">
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 44 44" aria-hidden>
        <circle cx="22" cy="22" r="19" fill="none" stroke="#cbd5e1" strokeWidth="3" />
        {done > 0 && <circle cx="22" cy="22" r="19" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={RING} strokeDashoffset={RING * (1 - done / total)} />}
      </svg>
      <span className={`relative ${done > 0 ? 'text-emerald-brand-dark' : ''}`}>{done}/{total}</span>
    </span>
  )
}

export default function ExerciseTable({ exercises, locked, onChange, onLoadChange, onMove, onReplace, onRemove, onZoom, onTimer }: Props) {
  const { drag, listRef, handleProps, itemStyle } = useDragReorder(onMove)

  return (
    <ul ref={listRef} className="mx-3">
      {exercises.map((pe, i) => {
        const ex = resolveExercise(pe)
        const done = isExerciseDone(pe)
        const lift = drag?.from === i ? 'relative z-10 shadow-lg' : ''
        const motion = drag ? (drag.from === i ? '' : 'transition-transform') : ''

        return (
          <li key={pe.uid} style={itemStyle(i)} className={`select-none pb-3 [-webkit-touch-callout:none] ${motion}`}>
            {locked ? (
              // O cartão inteiro é o botão: cada toque marca uma série e inicia o descanso. A imagem abre o detalhe.
              <div
                role="button" tabIndex={0}
                aria-label={`${ex.name}: ${pe.doneSets} de ${pe.series} séries feitas`}
                onClick={() => {
                  if (done) return
                  onChange(pe.uid, { doneSets: pe.doneSets + 1 })
                  if (pe.rest > 0) onTimer(pe.rest, ex.name)
                }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition active:scale-[0.99] ${
                  done ? 'border-slate-200 bg-slate-100/70' : 'border-slate-200 bg-white shadow-sm'
                }`}
              >
                <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                  <ExerciseThumb size={56} key={ex.imagePath} path={ex.imagePath} alt={ex.name} onClick={() => onZoom(pe)} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-base font-semibold leading-snug ${done ? 'text-slate-500 line-through' : 'text-navy-900'}`}>{ex.name}</p>
                  {ex.tip && <p className="truncate text-[13px] text-slate-500">{ex.tip}</p>}
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs font-semibold tabular-nums">
                    <span>{pe.series} × {pe.reps.replace(' - ', ' - ')}</span>
                    <span className="text-emerald-brand-dark">{pe.rest}s</span>
                    <span>{pe.load != null ? `${fmtKg(pe.load)} kg` : '—'}</span>
                    {pe.prevLoad != null && <span className="text-[11px] font-medium text-slate-400">Ant: {fmtKg(pe.prevLoad)} kg</span>}
                  </p>
                </div>
                <Ring done={pe.doneSets} total={pe.series} />
              </div>
            ) : (
              <div className={`flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm ${lift}`}>
                <div className="flex items-center gap-1">
                  <button type="button" {...handleProps(i)} aria-label={`Arrastar ${ex.name}`}
                    className="-ml-1 flex h-11 w-11 shrink-0 cursor-grab touch-none select-none items-center justify-center text-slate-400 active:cursor-grabbing">
                    <GripVertical size={22} />
                  </button>
                  <button type="button" onClick={() => onReplace(pe.uid)} aria-label={`Substituir ${ex.name}`}
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-1.5 text-left">
                    <span className="truncate text-base font-semibold">{ex.name}</span>
                    <ArrowLeftRight size={16} className="shrink-0 text-slate-400" />
                  </button>
                  <button type="button" onClick={() => onRemove(pe.uid)} aria-label={`Remover ${ex.name}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-red-600 active:bg-red-50"><Trash2 size={20} /></button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <Pick label="Séries" value={pe.series} options={SERIES_OPTIONS}
                    onPick={(v) => onChange(pe.uid, { series: Number(v) })} />
                  <Pick label="Reps" value={pe.reps} options={REPS_OPTIONS} onPick={(v) => onChange(pe.uid, { reps: v })} />
                  <Pick label="Desc." value={pe.rest} options={REST_OPTIONS} suffix="s" onPick={(v) => onChange(pe.uid, { rest: Number(v) })} />
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[11px] font-medium text-slate-500">Carga (kg)</span>
                    <LoadPick value={pe.load} onCommit={(v) => onLoadChange(pe.uid, v)} />
                  </div>
                </div>
                {pe.prevLoad != null && <p className="-mt-1 text-right text-[11px] text-slate-400">Ant: {fmtKg(pe.prevLoad)} kg</p>}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
