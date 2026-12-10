import { Check, GripVertical, Trash2 } from 'lucide-react'
import type { PlanExercise } from '../lib/types'
import { resolveExercise } from '../lib/plan'
import ExerciseThumb from './ExerciseThumb'
import { NumberInput } from './Field'
import { useDragReorder } from './useDragReorder'
import { REPS_OPTIONS, REST_OPTIONS, SERIES_OPTIONS } from '../data/options'

const GRID_LOCKED = 'grid grid-cols-[40px_minmax(0,1fr)_20px_36px_36px_48px] gap-x-1 items-center'
const GRID_EDIT = 'grid grid-cols-[40px_minmax(0,1fr)_28px_44px_44px_58px] gap-x-1.5 items-center'

interface Props {
  exercises: PlanExercise[]
  locked: boolean
  onChange: (uid: string, patch: Partial<PlanExercise>) => void
  onLoadChange: (uid: string, load: number | null) => void
  onMove: (from: number, to: number) => void
  onReplace: (uid: string) => void
  onRemove: (uid: string) => void
  onZoom: (pe: PlanExercise) => void
  onTimer: (seconds: number) => void
}

/** Dropdown compacto; se o valor atual não estiver na lista (ex.: ficha importada), ele é incluído. */
function Pick<T extends string | number>({ value, options, onPick, label, suffix = '', className = '' }: {
  value: T; options: readonly T[]; onPick: (v: string) => void; label: string; suffix?: string; className?: string
}) {
  const list = options.includes(value) ? options : [...options, value]
  return (
    <select aria-label={label} value={String(value)} onChange={(e) => onPick(e.target.value)}
      className={`w-full appearance-none rounded border border-navy-100 bg-white py-1 text-center font-bold outline-none focus:border-emerald-brand ${className}`}>
      {list.map((o) => <option key={String(o)} value={String(o)}>{o}{suffix}</option>)}
    </select>
  )
}

const fmtKg = (n: number) => `${Number.isInteger(n) ? n : n.toString().replace('.', ',')}`

export default function ExerciseTable({ exercises, locked, onChange, onLoadChange, onMove, onReplace, onRemove, onZoom, onTimer }: Props) {
  const { drag, listRef, handleProps, itemStyle } = useDragReorder(onMove)
  const GRID = locked ? GRID_LOCKED : GRID_EDIT
  return (
    <div className="mx-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className={`${GRID} border-b border-slate-200 bg-slate-50 px-2 py-2.5 text-[9px] font-extrabold uppercase tracking-wide text-slate-500`}>
        <span className="text-center">Img</span>
        <span>Exercício</span>
        <span className="text-center">Sér.</span>
        <span className="text-center">Reps</span>
        <span className="text-center">Desc.</span>
        <span className="text-center">Carga</span>
      </div>
      <ul ref={listRef}>
        {exercises.map((pe, i) => {
          const ex = resolveExercise(pe)
          const info = (
            <>
              <p className={`text-xs font-bold leading-tight break-words ${pe.done ? 'text-slate-400 line-through' : ''}`}>
                {ex.name}
              </p>
              <p className="mt-1 truncate text-[10px] leading-tight text-slate-500">
                {ex.muscleGroup}
                {ex.tip && <> • {ex.tip}</>}
              </p>
            </>
          )
          return (
            <li key={pe.uid} style={itemStyle(i)} className={`select-none [-webkit-touch-callout:none] border-b border-slate-100 last:border-b-0 ${pe.done ? 'bg-emerald-brand-soft/50' : 'bg-white'} ${
              drag?.from === i ? 'relative z-10 shadow-lg' : drag ? 'transition-transform' : 'transition-colors'
            }`}>
              <div className={`${GRID} px-2 py-2.5`}>
                <ExerciseThumb size={40} key={ex.imagePath} path={ex.imagePath} alt={ex.name} onClick={() => onZoom(pe)} />

                {/* EXERCÍCIO + check de conclusão */}
                <div className="min-w-0 flex items-start gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChange(pe.uid, { done: !pe.done })}
                    disabled={!locked}
                    aria-pressed={pe.done}
                    aria-label={pe.done ? `Desmarcar ${ex.name}` : `Marcar ${ex.name} como feito`}
                    className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[5px] border transition ${locked ? 'active:scale-90' : 'opacity-40'} ${
                      pe.done ? 'border-emerald-brand bg-emerald-brand text-white' : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check size={12} strokeWidth={3} />
                  </button>
                  {locked ? (
                    <div className="min-w-0">{info}</div>
                  ) : (
                    <button type="button" onClick={() => onReplace(pe.uid)} aria-label={`Substituir ${ex.name}`}
                      className="min-w-0 flex-1 rounded-md text-left active:bg-navy-50">
                      {info}
                    </button>
                  )}
                </div>

                {/* SÉRIES */}
                {locked ? (
                  <span className="text-center text-sm font-bold">{pe.series}</span>
                ) : (
                  <Pick label="Séries" value={pe.series} options={SERIES_OPTIONS} className="text-sm"
                    onPick={(v) => onChange(pe.uid, { series: Number(v) })} />
                )}

                {/* REPS */}
                {locked ? (
                  <span className="text-center text-xs font-semibold whitespace-nowrap">{pe.reps.replace(' - ', '-')}</span>
                ) : (
                  <Pick label="Repetições" value={pe.reps} options={REPS_OPTIONS} className="text-[11px]"
                    onPick={(v) => onChange(pe.uid, { reps: v })} />
                )}

                {/* DESCANSO */}
                {locked ? (
                  <button
                    type="button"
                    onClick={() => onTimer(pe.rest)}
                    disabled={pe.rest <= 0}
                    aria-label={`Iniciar descanso de ${pe.rest} segundos`}
                    className="rounded-lg bg-slate-100 py-1 text-[11px] font-bold text-slate-600 active:scale-95 active:bg-emerald-brand-soft disabled:opacity-40"
                  >
                    {pe.rest}s
                  </button>
                ) : (
                  <Pick label="Descanso em segundos" value={pe.rest} options={REST_OPTIONS} suffix="s" className="text-[11px]"
                    onPick={(v) => onChange(pe.uid, { rest: Number(v) })} />
                )}

                {/* CARGA */}
                {locked ? (
                  <div className="rounded-lg border border-dashed border-slate-300 py-1 text-center leading-tight">
                    <p className="text-sm font-extrabold">{pe.load != null ? <>{fmtKg(pe.load)}<span className="text-[10px] font-semibold"> kg</span></> : '—'}</p>
                    {pe.prevLoad != null && <p className="text-[9px] text-slate-400">Ant:{fmtKg(pe.prevLoad)}</p>}
                  </div>
                ) : (
                  <div className="text-center leading-tight">
                    <div className="flex items-center justify-center gap-0.5">
                      <NumberInput ariaLabel="Carga em kg" value={pe.load} step={0.5}
                        onCommit={(v) => onLoadChange(pe.uid, v)} className="w-9 py-1 text-sm font-extrabold" />
                      <span className="text-[10px] font-semibold">kg</span>
                    </div>
                    {pe.prevLoad != null && <p className="text-[9px] text-navy-800/60">Ant: {fmtKg(pe.prevLoad)}kg</p>}
                  </div>
                )}
              </div>

              {!locked && (
                <div className="flex items-center justify-end gap-1 px-2 pb-2">
                  <button type="button" {...handleProps(i)} aria-label={`Arrastar ${ex.name}`}
                    className="cursor-grab touch-none select-none rounded-md border border-navy-100 p-1.5 active:cursor-grabbing active:bg-navy-50">
                    <GripVertical size={16} />
                  </button>
                  <button type="button" onClick={() => onRemove(pe.uid)} aria-label={`Remover ${ex.name}`}
                    className="rounded-md border border-red-200 p-1.5 text-red-600 active:bg-red-50"><Trash2 size={16} /></button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
