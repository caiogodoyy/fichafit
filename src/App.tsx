import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus, RotateCcw, Moon, ArrowLeftRight, Eraser, ClipboardList, FileDown } from 'lucide-react'
import Header from './components/Header'
import ExerciseTable from './components/ExerciseTable'
import RestTimer, { unlockAlarm } from './components/RestTimer'
import ImageModal from './components/ImageModal'
import ImportLinkModal from './components/ImportLinkModal'
import MenuSheet from './components/MenuSheet'
import InfoModal from './components/InfoModal'
import { estimateMinutes } from './lib/duration'
import CelebrationModal from './components/CelebrationModal'
import ConfirmModal, { type ConfirmState } from './components/ConfirmModal'
import { ACTIVITY_TYPES, CARDIO_PICK } from './data/cardio'
import CardioBlock from './components/CardioBlock'
import CardioPicker from './components/CardioPicker'
import DaySwapPicker from './components/DaySwapPicker'
import TemplatePicker from './components/TemplatePicker'
import { buildPlanFromTemplate } from './data/templates'
import ExercisePicker from './components/ExercisePicker'
import { DAY_META, type Day, type Plan, type PlanExercise } from './lib/types'
import { dayComplete, dayHeading, dayTitle, emptyCardio, emptyPlan, hasCardio, hasProgress, isExerciseDone, keepPairs, resetDay, resolveExercise, todayIndex } from './lib/plan'
import { loadPlan, requestPersistence, savePlan } from './lib/storage'
import { clearPlanFromLocation, readPlanFromLocation } from './lib/share'

type Pending = Plan | null

export default function App() {
  const [plan, setPlan] = useState<Plan>(loadPlan)
  const [locked, setLocked] = useState(true) // sempre abre travado
  const [dayIdx, setDayIdx] = useState(todayIndex)
  const [timer, setTimer] = useState<{ id: number; seconds: number; name: string } | null>(null)
  const [zoom, setZoom] = useState<PlanExercise | null>(null)
  const [menu, setMenu] = useState(false)
  const [info, setInfo] = useState(false)
  const [pasting, setPasting] = useState(false)
  const [picker, setPicker] = useState(false)
  const [replacing, setReplacing] = useState<string | null>(null) // uid do exercício a substituir
  const [templates, setTemplates] = useState(false)
  const [swapping, setSwapping] = useState(false)
  const [cardioPicker, setCardioPicker] = useState(false)
  const [activityPicker, setActivityPicker] = useState(false)
  const [pending, setPending] = useState<Pending>(() => {
    const p = readPlanFromLocation()
    return p ?? null
  })
  const [celebrate, setCelebrate] = useState<number | null>(null) // índice do dia concluído
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)
  const [toast, setToast] = useState({ msg: '', visible: false }) // o texto fica durante o fade out
  const toastTimer = useRef<number>(0)

  const notify = useCallback((msg: string, ms = 2800) => {
    setToast({ msg, visible: true })
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast({ msg, visible: false }), ms)
  }, [])

  // Persistência em tempo real + armazenamento persistente
  // Durante a edição (destravado) nada é gravado: só o botão Salvar persiste as alterações.
  useEffect(() => { if (locked) savePlan(plan) }, [plan, locked])
  useEffect(() => { void requestPersistence() }, [])

  const update = useCallback((fn: (p: Plan) => Plan) => setPlan((p) => ({ ...fn(p), updatedAt: Date.now() })), [])
  const day = plan.days[dayIdx]
  const patchDay = (patch: Partial<Day>) =>
    update((p) => ({ ...p, days: p.days.map((d, i) => (i === dayIdx ? { ...d, ...patch } : d)) }))
  const patchExercises = (fn: (list: PlanExercise[]) => PlanExercise[]) =>
    update((p) => ({ ...p, days: p.days.map((d, i) => (i === dayIdx ? { ...d, exercises: fn(d.exercises) } : d)) }))

  const onChange = (target: string | string[], patch: Partial<PlanExercise>) => {
    const uids = Array.isArray(target) ? target : [target]
    if (locked && patch.doneSets !== undefined && dayComplete({ ...day, exercises: day.exercises.map((e) => (uids.includes(e.uid) ? { ...e, ...patch } : e)) })) setCelebrate(dayIdx)
    patchExercises((l) => l.map((e) => {
      if (!uids.includes(e.uid)) return e
      const n = { ...e, ...patch }
      return { ...n, doneSets: Math.min(n.doneSets, n.series) } // menos séries que as já feitas: limita
    }))
  }
  const onLoadChange = (uid: string, load: number | null) =>
    patchExercises((l) => l.map((e) => {
      if (e.uid !== uid || e.load === load) return e
      return { ...e, load, prevLoad: e.load != null ? e.load : e.prevLoad }
    }))
  const onReorder = (uids: string[]) =>
    patchExercises((l) => (uids.length === l.length && uids.every((u) => l.some((e) => e.uid === u)) ? uids.map((u) => l.find((e) => e.uid === u)!) : l))
  // O par divide séries e progresso: o 1º passa a seguir o 2º
  const onPair = (uid: string) => patchExercises((l) => l.map((e, i) => {
    if (e.uid === uid) return { ...e, biset: true as const, series: l[i + 1].series, doneSets: l[i + 1].doneSets }
    return e
  }))
  const onUnpair = (uid: string) => patchExercises((l) => l.map((e) => (e.uid === uid ? { ...e, biset: undefined } : e)))
  // Troca só o exercício: séries, reps, descanso e carga ficam. "Ant:" era do exercício antigo.
  const onReplace = (uid: string, { exId, name, group, tip, unilateral }: PlanExercise) =>
    patchExercises((l) => l.map((e) => (e.uid === uid ? { ...e, exId, name, group, tip, unilateral, prevLoad: null, doneSets: 0 } : e)))
  const onRemove = (uid: string) => {
    const pe = day.exercises.find((e) => e.uid === uid)
    if (pe) setConfirm({
      title: 'Remover exercício?', message: `"${resolveExercise(pe).name}" será removido deste dia.`,
      confirmLabel: 'Remover', danger: true, onConfirm: () => patchExercises((l) => keepPairs(l, l.filter((e) => e.uid !== uid))),
    })
  }

  const dayIsEmpty = day.exercises.length === 0 && !day.warmup && !hasCardio(day.cardio) && !hasCardio(day.activity)
  const clearDay = () =>
    setConfirm({
      title: `Limpar ${DAY_META[dayIdx].long}?`, message: 'Exercícios, aquecimento, cardio e atividade deste dia serão apagados. A alteração só é gravada ao tocar em Salvar.',
      confirmLabel: 'Limpar dia', danger: true,
      onConfirm: () => patchDay({ title: '', warmup: '', cardio: emptyCardio(), activity: emptyCardio(), exercises: [] }),
    })
  const swapDays = (to: number) => {
    const from = dayIdx
    update((p) => {
      const content = (d: Day) => ({ title: d.title, warmup: d.warmup, cardio: d.cardio, activity: d.activity, exercises: d.exercises })
      return { ...p, days: p.days.map((d, i) => (i === from ? { ...d, ...content(p.days[to]) } : i === to ? { ...d, ...content(p.days[from]) } : d)) }
    })
    setSwapping(false)
    notify(`${DAY_META[from].long} trocada com ${DAY_META[to].long}`)
  }

  const toggleLock = () => {
    if (locked) {
      setLocked(false)
      setTimer(null)
      return
    }
    // Salvar: cardio exige tempo ou distância; atividade exige tempo
    const bad = plan.days.findIndex((d) => (hasCardio(d.cardio) && !d.cardio.minutes && !d.cardio.km) || (hasCardio(d.activity) && !d.activity.minutes))
    if (bad >= 0) {
      const bd = plan.days[bad]
      setDayIdx(bad)
      notify(hasCardio(bd.cardio) && !bd.cardio.minutes && !bd.cardio.km
        ? `Cardio de ${DAY_META[bad].long}: informe o tempo (min) ou a distância (km)`
        : `Atividade de ${DAY_META[bad].long}: informe o tempo (min)`)
      return
    }
    savePlan(plan)
    notify('Alterações salvas', 1200)
    setLocked(true)
  }

  // Campos numéricos e a carga só confirmam ao perder o foco (no iOS, tocar num botão não tira o foco).
  // Força o blur e executa depois, já com o estado atualizado.
  const toggleRef = useRef(toggleLock)
  toggleRef.current = toggleLock
  const onToggleLock = () => {
    const a = document.activeElement
    if (a instanceof HTMLInputElement || a instanceof HTMLSelectElement) {
      a.blur()
      window.setTimeout(() => toggleRef.current(), 0)
    } else toggleLock()
  }

  const askReplace = (c: Pick<ConfirmState, 'title' | 'message' | 'confirmLabel' | 'danger'>, next: Plan) =>
    setConfirm({ ...c, onConfirm: () => { setPlan(next); setMenu(false); notify('Ficha atualizada') } })

  const planEmpty = plan.days.every((d) => d.exercises.length === 0 && !hasCardio(d.cardio) && !hasCardio(d.activity) && !d.warmup)
  const importPlan = (p: Plan) => { setPlan({ ...p, updatedAt: Date.now() }); setLocked(true); setTimer(null); notify('Ficha importada') }
  const closePending = () => { clearPlanFromLocation(); setPending(null) }
  const estimate = useMemo(() => estimateMinutes(day.exercises), [day.exercises])
  const duration = estimate + (day.cardio.minutes ?? 0) + (day.activity.minutes ?? 0) // treino + cardio + atividade
  const extraCount = (hasCardio(day.cardio) ? 1 : 0) + (hasCardio(day.activity) ? 1 : 0)
  const itemCount = day.exercises.length
  const doneCount = day.exercises.filter(isExerciseDone).length
  const totalSets = day.exercises.reduce((n, e) => n + e.series, 0)
  const title = dayHeading(day)
  const askZero = () => setConfirm({
    title: 'Zerar as séries de hoje?', message: 'As séries feitas deste dia serão zeradas. Os exercícios continuam na ficha.', confirmLabel: 'Zerar',
    onConfirm: () => {
      setTimer(null)
      update((p) => ({ ...p, days: p.days.map((d, i) => (i === dayIdx ? resetDay(d) : d)) }))
    },
  })

  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50 shadow-sm pb-28">
      <Header locked={locked} onToggleLock={onToggleLock} onMenu={() => setMenu(true)} />

      {pending && (
        <div role="status" className="mx-4 mt-3 rounded-2xl border border-emerald-300 bg-emerald-soft/40 p-3">
          <p className="flex items-center gap-2 text-sm font-semibold"><FileDown size={18} className="text-emerald-900" /> Ficha recebida por link</p>
          <p className="mt-1 text-[13px] text-slate-600">
            {pending.days.reduce((n, d) => n + d.exercises.length, 0)} exercícios em {pending.days.filter((d) => d.exercises.length > 0).length} dias.
            Importar substitui a sua ficha atual.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => { importPlan(pending); closePending() }} className="min-h-11 rounded-xl bg-navy-900 text-[13px] font-semibold text-white active:scale-95">Importar</button>
            <button type="button" onClick={closePending} className="min-h-11 rounded-xl border border-slate-300 bg-white text-[13px] font-semibold active:bg-slate-100">Ignorar</button>
          </div>
        </div>
      )}

      {locked && planEmpty ? (
        <div className="flex flex-col items-center px-6 pt-16 text-center">
          <span className="flex h-28 w-28 items-center justify-center rounded-3xl border border-slate-200 bg-white text-navy-900 shadow-sm"><ClipboardList size={56} strokeWidth={1.5} /></span>
          <h2 className="mt-8 text-2xl font-bold tracking-tight">Monte sua ficha</h2>
          <p className="mt-2 text-sm text-slate-500">Sem login e sem complicação. Sua semana de treinos salva direto no aparelho.</p>
          <button type="button" onClick={() => setTemplates(true)} className="mt-6 min-h-12 w-full rounded-xl bg-navy-900 text-sm font-semibold text-white active:scale-[0.98]">Carregar um template</button>
          <button type="button" onClick={() => setLocked(false)} className="mt-3 min-h-12 w-full rounded-xl border border-slate-300 bg-white text-sm font-semibold active:bg-slate-100">Começar do zero</button>
        </div>
      ) : (
      <>

      {/* Abas dos dias */}
      <nav aria-label="Dias da semana" className="sticky top-[68px] z-20 no-scrollbar flex gap-1.5 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2.5">
        {DAY_META.map((d, i) => {
          const n = plan.days[i].exercises.length
          const activeRest = n === 0 && (hasCardio(plan.days[i].cardio) || hasCardio(plan.days[i].activity))
          const sel = i === dayIdx
          // Contorno = tipo do dia; a aba selecionada é preenchida com a cor do contorno
          const style = n > 0
            ? sel ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-900 bg-white text-navy-900'
            : activeRest
              ? sel ? 'border-emerald-brand bg-emerald-brand text-white' : 'border-emerald-brand/50 bg-white text-emerald-brand-dark'
              : sel ? 'border-dashed border-slate-400 bg-slate-400 text-white' : 'border-dashed border-slate-300 bg-white text-slate-400'
          return (
            <button key={d.key} type="button" onClick={() => setDayIdx(i)} aria-current={i === dayIdx}
              className={`relative min-w-0 flex-1 rounded-xl border-2 px-1 py-2 text-[11px] font-extrabold uppercase transition active:scale-95 ${style}`}>
              {d.short}
              {i === todayIndex() && <span className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${sel ? 'bg-white' : n > 0 ? 'bg-navy-900' : 'bg-emerald-brand'}`} aria-label="hoje" />}
              <span className="sr-only">{n > 0 ? ' (treino)' : activeRest ? ' (somente cardio/atividade)' : ' (descanso)'}</span>
            </button>
          )
        })}
      </nav>

      {/* Cartão do dia */}
      <section className="m-4 mb-3 flex items-center justify-between gap-3 rounded-[20px] border border-slate-200 bg-white p-4 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.06)]">
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-snug tracking-tight text-navy-900">{title}</h2>
          {day.exercises.length > 0 ? (
            <p className="mt-1 text-[13px] tabular-nums text-slate-500">
              {day.exercises.length} {day.exercises.length === 1 ? 'exercício' : 'exercícios'} · {totalSets} {totalSets === 1 ? 'série' : 'séries'}{duration > 0 && ` · ~${duration} min`}
            </p>
          ) : extraCount > 0 ? (
            <p className="mt-1 text-[13px] tabular-nums text-slate-500">{extraCount} {extraCount === 1 ? 'atividade' : 'atividades'}{duration > 0 && ` · ~${duration} min`}</p>
          ) : (
            <p className="mt-1 text-[13px] text-slate-500">Nenhum exercício, cardio ou atividade planejado</p>
          )}
        </div>
        {locked && itemCount > 0 && (
          <div className="flex shrink-0 items-center gap-2">
            {hasProgress(day) && (
              <button type="button" onClick={askZero} aria-label="Zerar séries do dia"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 active:scale-90 active:bg-slate-100">
                <RotateCcw size={16} />
              </button>
            )}
            <span className="rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold tabular-nums text-emerald-900">{doneCount} / {itemCount}</span>
          </div>
        )}
      </section>

      {locked && day.warmup && (
        <p className="mx-4 mb-3 text-[13px] text-slate-500"><span className="font-semibold text-navy-900">Aquecimento:</span> {day.warmup}</p>
      )}
      {!locked && (
        <label className="mx-4 mb-3 flex flex-col gap-1">
          <span className="text-[13px] font-semibold">Aquecimento</span>
          <input type="text" value={day.warmup} maxLength={60} onChange={(e) => patchDay({ warmup: e.target.value })} placeholder="Ex.: Mobilidade de ombro"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] outline-none placeholder:text-slate-400 focus:border-emerald-brand focus:ring-2 focus:ring-emerald-soft" />
        </label>
      )}

      {/* Tabela */}
      {day.exercises.length > 0 ? (
        <ExerciseTable exercises={day.exercises} locked={locked} onChange={onChange} onLoadChange={onLoadChange}
          onReorder={onReorder} onPair={onPair} onUnpair={onUnpair} onReplace={setReplacing} onRemove={onRemove} onZoom={setZoom} onTimer={(seconds, name) => { unlockAlarm(); setTimer({ id: Date.now(), seconds, name }) }} />
      ) : extraCount === 0 && (
        <div className="mx-4 mb-3 flex flex-col items-center gap-2 rounded-[20px] border-2 border-dashed border-slate-300 px-6 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Moon size={22} /></span>
          <p className="text-[15px] font-semibold">Dia de recuperação</p>
          <p className="text-[13px] text-slate-500">
            {locked ? 'Sem treinos para hoje. Se quiser adicionar exercícios, cardio ou atividade, toque em Modo Treino para editar.' : 'Nenhum exercício adicionado ainda.'}
          </p>
        </div>
      )}

      {!locked && (
        <button type="button" onClick={() => setPicker(true)}
          className="mx-4 mb-3 flex min-h-11 w-[calc(100%-2rem)] items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-soft/25 py-3 text-[15px] font-semibold text-emerald-900 active:bg-emerald-soft/40">
          <Plus size={20} /> Adicionar exercício
        </button>
      )}

      <CardioBlock showError={!locked} cardio={day.cardio} locked={locked} onChange={(cardio) => patchDay({ cardio })} onPickType={() => setCardioPicker(true)} />
      <CardioBlock kind="activity" showError={!locked} cardio={day.activity} locked={locked} onChange={(activity) => patchDay({ activity })} onPickType={() => setActivityPicker(true)} />

      {!locked && (
        <div className="mx-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setSwapping(true)}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-[13px] font-semibold text-navy-900 active:bg-slate-100">
            <ArrowLeftRight size={16} /> Trocar dia com…
          </button>
          <button type="button" onClick={clearDay} disabled={dayIsEmpty}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-red-100 text-[13px] font-semibold text-red-900 active:bg-red-200 disabled:opacity-40">
            <Eraser size={16} /> Limpar dia
          </button>
        </div>
      )}

      </>
      )}

      {timer && <RestTimer key={timer.id} seconds={timer.seconds} name={timer.name} onClose={() => setTimer(null)} />}
      {zoom && <ImageModal exercise={resolveExercise(zoom)} onClose={() => setZoom(null)} />}
      {picker && <ExercisePicker onClose={() => setPicker(false)} onPick={(pe) => { patchExercises((l) => [...l, pe]); setPicker(false) }} />}
      {replacing && <ExercisePicker title="Substituir exercício" submitLabel="Substituir" currentId={day.exercises.find((e) => e.uid === replacing)?.exId}
        subtitle={`Trocando ${resolveExercise(day.exercises.find((e) => e.uid === replacing) ?? day.exercises[0]).name} — mantém séries e carga`} onClose={() => setReplacing(null)} onPick={(pe) => { onReplace(replacing, pe); setReplacing(null) }} />}
      {cardioPicker && <CardioPicker title="Escolher cardio" types={CARDIO_PICK} current={day.cardio.type} onClose={() => setCardioPicker(false)}
        onPick={(type) => { patchDay({ cardio: { ...day.cardio, type } }); setCardioPicker(false) }} />}
      {activityPicker && <CardioPicker title="Escolher atividade" types={ACTIVITY_TYPES} current={day.activity.type} onClose={() => setActivityPicker(false)}
        onPick={(type) => { patchDay({ activity: { ...day.activity, type } }); setActivityPicker(false) }} />}
      {swapping && <DaySwapPicker days={plan.days} fromIdx={dayIdx} onPick={swapDays} onClose={() => setSwapping(false)} />}
      {templates && (
        <TemplatePicker onClose={() => setTemplates(false)} onPick={(t) => {
          setTemplates(false)
          if (planEmpty) { importPlan(buildPlanFromTemplate(t)); return }
          askReplace({ title: 'Substituir a ficha atual?', message: `Sua ficha será trocada pelo template "${t.name}". Cargas e cardio ficam vazios.`, confirmLabel: 'Substituir' }, buildPlanFromTemplate(t))
        }} />
      )}
      {pasting && <ImportLinkModal plan={plan} onClose={() => setPasting(false)} onImport={(p) => { setPasting(false); importPlan(p) }} />}
      {info && <InfoModal onClose={() => setInfo(false)} />}
      {menu && (
        <MenuSheet onInfo={() => { setMenu(false); setInfo(true) }} onClose={() => setMenu(false)} onLink={() => { setMenu(false); setPasting(true) }}
          onTemplates={() => { setMenu(false); setTemplates(true) }}
          onClear={() => askReplace({ title: 'Apagar toda a ficha?', message: 'Todos os dias, exercícios e cargas serão apagados. Esta ação não pode ser desfeita.', confirmLabel: 'Apagar tudo', danger: true }, emptyPlan())} />
      )}
      {celebrate !== null && (
        <CelebrationModal
          dayName={DAY_META[celebrate].long}
          title={dayTitle(plan.days[celebrate].exercises)}
          count={plan.days[celebrate].exercises.length}
          sets={plan.days[celebrate].exercises.reduce((n, e) => n + e.series, 0)}
          onClose={() => {
            const i = celebrate
            update((p) => ({ ...p, days: p.days.map((d, k) => (k === i ? resetDay(d) : d)) }))
            setTimer(null)
            setCelebrate(null)
          }}
        />
      )}
      {confirm && <ConfirmModal state={confirm} onClose={() => setConfirm(null)} />}
      <div role="status" className={`pointer-events-none fixed left-1/2 top-1/2 z-[70] -translate-x-1/2 -translate-y-1/2 w-max max-w-[90vw] rounded-full text-center bg-navy-900 px-4 py-2 text-xs font-bold text-white shadow-lg transition-opacity ${toast.visible ? 'opacity-100 duration-150' : 'opacity-0 duration-500'}`}>{toast.msg}</div>
    </div>
  )
}
