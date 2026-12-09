import { Check, ChevronDown, ChevronUp, Trash2, Timer } from 'lucide-react'
import type { PlanExercise } from '../lib/types'
import { resolveExercise } from '../lib/plan'
import ExerciseThumb from './ExerciseThumb'
import { NumberInput } from './Field'
import { REPS_OPTIONS, REST_OPTIONS, SERIES_OPTIONS } from '../data/options'

export const GRID = 'grid grid-cols-[52px_minmax(0,1fr)_28px_44px_44px_58px] gap-x-1.5 items-center'

interface Props {
  exercises: PlanExercise[]
  locked: boolean
  onChange: (uid: string, patch: Partial<PlanExercise>) => void
  onLoadChange: (uid: string, load: number | null) => void
  onMove: (uid: string, dir: -1 | 1) => void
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

export default function ExerciseTable({ exercises, locked, onChange, onLoadChange, onMove, onRemove, onZoom, onTimer }: Props) {
  return (
    <div className="bg-white">
      <div className={`${GRID} bg-navy-900 px-2 py-1.5 text-[9px] font-bold uppercase tracking-wide text-white`}>
        <span className="text-center">Img</span>
        <span>Exercício</span>
        <span className="text-center">Sér.</span>
        <span className="text-center">Reps</span>
        <span className="text-center">Desc.</span>
        <span className="text-center">Carga</span>
      </div>
      <ul>
        {exercises.map((pe, i) => {
          const ex = resolveExercise(pe)
          return (
            <li key={pe.uid} className={`border-b border-navy-100 transition-colors ${pe.done ? 'bg-emerald-brand-soft' : ''}`}>
              <div className={`${GRID} px-2 py-2`}>
                <ExerciseThumb key={ex.imagePath} path={ex.imagePath} alt={ex.name} onClick={() => onZoom(pe)} />

                {/* EXERCÍCIO + check de conclusão */}
                <div className="min-w-0 flex items-start gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChange(pe.uid, { done: !pe.done })}
                    disabled={!locked}
                    aria-pressed={pe.done}
                    aria-label={pe.done ? `Desmarcar ${ex.name}` : `Marcar ${ex.name} como feito`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${locked ? 'active:scale-90' : 'opacity-40'} ${
                      pe.done ? 'border-emerald-brand bg-emerald-brand text-white' : 'border-navy-100 bg-white text-transparent'
                    }`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </button>
                  <div className="min-w-0">
                    <p className={`text-[12.5px] font-bold leading-tight break-words ${pe.done ? 'line-through decoration-emerald-brand/60 text-navy-900/60' : ''}`}>
                      {ex.name}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-tight text-navy-800/70">
                      <span className="font-semibold text-emerald-brand-dark">{ex.muscleGroup}</span>
                      {ex.tip && <> · {ex.tip}</>}
                    </p>
                  </div>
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
                  <span className="text-center text-xs font-semibold whitespace-nowrap">{pe.reps}</span>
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
                    className="flex flex-col items-center justify-center rounded-md bg-emerald-brand-soft py-1 text-emerald-brand-dark active:scale-95 disabled:opacity-40"
                  >
                    <Timer size={11} aria-hidden />
                    <span className="text-xs font-bold leading-none">{pe.rest}s</span>
                  </button>
                ) : (
                  <Pick label="Descanso em segundos" value={pe.rest} options={REST_OPTIONS} suffix="s" className="text-[11px]"
                    onPick={(v) => onChange(pe.uid, { rest: Number(v) })} />
                )}

                {/* CARGA */}
                {locked ? (
                  <div className="text-center leading-tight">
                    <p className="text-sm font-extrabold">{pe.load != null ? <>{fmtKg(pe.load)}<span className="text-[10px] font-semibold"> kg</span></> : '—'}</p>
                    {pe.prevLoad != null && <p className="text-[9px] text-navy-800/60">Ant: {fmtKg(pe.prevLoad)}kg</p>}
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
                  <button type="button" onClick={() => onMove(pe.uid, -1)} disabled={i === 0} aria-label="Mover para cima"
                    className="rounded-md border border-navy-100 p-1.5 disabled:opacity-30 active:bg-navy-50"><ChevronUp size={16} /></button>
                  <button type="button" onClick={() => onMove(pe.uid, 1)} disabled={i === exercises.length - 1} aria-label="Mover para baixo"
                    className="rounded-md border border-navy-100 p-1.5 disabled:opacity-30 active:bg-navy-50"><ChevronDown size={16} /></button>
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
