import { ArrowLeftRight, Check, GripVertical, Link2, Trash2, Unlink } from 'lucide-react'
import type { PlanExercise } from '../lib/types'
import { isExerciseDone, resolveExercise } from '../lib/plan'
import ExerciseThumb from './ExerciseThumb'
import LoadPick from './LoadPick'
import { useDragReorder } from './useDragReorder'
import { REPS_OPTIONS, REST_OPTIONS, SERIES_OPTIONS } from '../data/options'

interface Props {
  exercises: PlanExercise[]
  locked: boolean
  onChange: (uid: string | string[], patch: Partial<PlanExercise>) => void
  onLoadChange: (uid: string, load: number | null) => void
  onReorder: (uids: string[]) => void
  onPair: (uid: string) => void
  onUnpair: (uid: string) => void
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

export default function ExerciseTable({ exercises, locked, onChange, onLoadChange, onReorder, onPair, onUnpair, onReplace, onRemove, onZoom, onTimer }: Props) {
  // Um bi-set (dois exercícios, o 1º com `biset`) é um único item da lista: um cartão, uma alça, uma série compartilhada.
  const groups: PlanExercise[][] = []
  exercises.forEach((e, i) => {
    if (i > 0 && exercises[i - 1].biset) groups[groups.length - 1].push(e)
    else groups.push([e])
  })
  const { drag, listRef, handleProps, itemStyle } = useDragReorder((from, to) => {
    const g = [...groups]
    g.splice(to, 0, ...g.splice(from, 1))
    onReorder(g.flat().map((e) => e.uid))
  })

  const nameRow = (pe: PlanExercise, lead: React.ReactNode, extra?: React.ReactNode) => {
    const ex = resolveExercise(pe)
    return (
      <div className="flex items-center gap-1">
        {lead}
        <button type="button" onClick={() => onReplace(pe.uid)} aria-label={`Substituir ${ex.name}`}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-1.5 text-left">
          <span className="truncate text-base font-semibold">{ex.name}</span>
          <ArrowLeftRight size={16} className="shrink-0 text-slate-400" />
        </button>
        {extra}
        <button type="button" onClick={() => onRemove(pe.uid)} aria-label={`Remover ${ex.name}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-red-600 active:bg-red-50"><Trash2 size={20} /></button>
      </div>
    )
  }
  const repsLoad = (pe: PlanExercise) => (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Pick label="Reps" value={pe.reps} options={REPS_OPTIONS} onPick={(v) => onChange(pe.uid, { reps: v })} />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-500">Carga (kg)</span>
          <LoadPick value={pe.load} onCommit={(v) => onLoadChange(pe.uid, v)} />
        </div>
      </div>
      {pe.prevLoad != null && <p className="-mt-1 text-right text-[11px] text-slate-400">Ant: {fmtKg(pe.prevLoad)} kg</p>}
    </>
  )
  const seriesRest = (pe: PlanExercise, uids: string | string[]) => (
    <div className="grid grid-cols-2 gap-2">
      <Pick label="Séries" value={pe.series} options={SERIES_OPTIONS} onPick={(v) => onChange(uids, { series: Number(v) })} />
      <Pick label="Desc." value={pe.rest} options={REST_OPTIONS} suffix="s" onPick={(v) => onChange(pe.uid, { rest: Number(v) })} />
    </div>
  )
  const grip = (g: number, name: string) => (
    <button type="button" {...handleProps(g)} aria-label={`Arrastar ${name}`}
      className="-ml-1 flex h-11 w-11 shrink-0 cursor-grab touch-none select-none items-center justify-center text-slate-400 active:cursor-grabbing">
      <GripVertical size={22} />
    </button>
  )

  return (
    <ul ref={listRef} className="mx-3">
      {groups.map((g, gi) => {
        const pair = g.length === 2
        const pe = g[0]
        const last = g[g.length - 1] // o 2º do par (ou o próprio): guarda séries, descanso e progresso
        const uids = g.map((e) => e.uid)
        const done = isExerciseDone(last)
        const lift = drag?.from === gi ? 'relative z-10 shadow-lg' : ''
        const motion = drag ? (drag.from === gi ? '' : 'transition-transform') : ''
        const canPair = !locked && !pair && groups[gi + 1]?.length === 1
        const names = g.map((e) => resolveExercise(e).name)

        return (
          <li key={pe.uid} style={itemStyle(gi)} className={`select-none ${canPair ? '' : 'pb-3'} [-webkit-touch-callout:none] ${motion}`}>
            {locked ? (
              // O cartão inteiro é o botão: cada toque marca uma série e inicia o descanso. A imagem abre o detalhe.
              <div
                role="button" tabIndex={0}
                aria-label={`${names.join(' + ')}: ${last.doneSets} de ${last.series} séries feitas`}
                onClick={() => {
                  if (done) return
                  onChange(uids, { doneSets: last.doneSets + 1 })
                  if (last.rest > 0) onTimer(last.rest, names.join(' + '))
                }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}
                className={`cursor-pointer rounded-2xl border p-3 transition active:scale-[0.99] ${
                  done ? 'border-slate-200 bg-slate-100/70' : 'border-slate-200 bg-white shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1 divide-y divide-slate-100">
                    {g.map((e, k) => {
                      const ex = resolveExercise(e)
                      return (
                        <div key={e.uid} className={`flex items-center gap-3 ${k > 0 ? 'pt-3' : g.length > 1 ? 'pb-3' : ''}`}>
                          <div onClick={(ev) => ev.stopPropagation()} onKeyDown={(ev) => ev.stopPropagation()}>
                            <ExerciseThumb size={56} key={ex.imagePath} path={ex.imagePath} alt={ex.name} onClick={() => onZoom(e)} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`truncate text-base font-semibold leading-snug ${done ? 'text-slate-500 line-through' : 'text-navy-900'}`}>{ex.name}</p>
                            {ex.tip && <p className="truncate text-[13px] text-slate-500">{ex.tip}</p>}
                            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs font-semibold tabular-nums">
                              <span>{pair ? `${e.reps} reps` : `${e.series} × ${e.reps}`}</span>
                              {!pair && <span className="text-emerald-brand-dark">{e.rest}s</span>}
                              <span>{e.load != null ? `${fmtKg(e.load)} kg` : '—'}</span>
                              {e.prevLoad != null && <span className="text-[11px] font-medium text-slate-400">Ant: {fmtKg(e.prevLoad)} kg</span>}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <Ring done={last.doneSets} total={last.series} />
                </div>
                {pair && (
                  <p className="mt-3 flex gap-x-2 border-t border-slate-100 pt-2 text-xs font-semibold tabular-nums">
                    <span>{last.series} séries</span>
                    <span className="text-emerald-brand-dark">{last.rest}s</span>
                  </p>
                )}
              </div>
            ) : pair ? (
              <div className={`flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm ${lift}`}>
                {nameRow(pe, grip(gi, names[0]), (
                  <button type="button" onClick={() => onUnpair(pe.uid)} aria-label="Desfazer bi-set"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 active:bg-slate-100"><Unlink size={20} /></button>
                ))}
                {repsLoad(pe)}
                <div className="border-t border-slate-100" />
                {nameRow(last, <span className="w-1" />)}
                {repsLoad(last)}
                <div className="border-t border-slate-100" />
                {seriesRest(last, uids)}
              </div>
            ) : (
              <div className={`flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm ${lift}`}>
                {nameRow(pe, grip(gi, names[0]))}
                <div className="grid grid-cols-4 gap-2">
                  <Pick label="Séries" value={pe.series} options={SERIES_OPTIONS} onPick={(v) => onChange(pe.uid, { series: Number(v) })} />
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
            {canPair && (
              <div className="flex justify-center py-1">
                <button type="button" onClick={() => onPair(pe.uid)} aria-label="Unir com o próximo exercício em bi-set"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 active:bg-slate-100 active:text-slate-700">
                  <Link2 size={18} />
                </button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
