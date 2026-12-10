import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus, RotateCcw, Moon, HeartPulse, ArrowLeftRight, Eraser, Timer } from 'lucide-react'
import Header from './components/Header'
import { TextField } from './components/Field'
import ExerciseTable from './components/ExerciseTable'
import RestTimer from './components/RestTimer'
import ImageModal from './components/ImageModal'
import ImportModal from './components/ImportModal'
import ImportLinkModal from './components/ImportLinkModal'
import MenuSheet from './components/MenuSheet'
import InfoModal from './components/InfoModal'
import { cardioLabel } from './lib/plan'
import { estimateMinutes } from './lib/duration'
import CelebrationModal from './components/CelebrationModal'
import ConfirmModal, { type ConfirmState } from './components/ConfirmModal'
import CardioBlock from './components/CardioBlock'
import DaySwapPicker from './components/DaySwapPicker'
import TemplatePicker from './components/TemplatePicker'
import { buildPlanFromTemplate } from './data/templates'
import ExercisePicker from './components/ExercisePicker'
import { DAY_META, type Day, type Plan, type PlanExercise } from './lib/types'
import { dayTitle, emptyCardio, emptyPlan, hasCardio, resetDay, resolveExercise, todayIndex } from './lib/plan'
import { loadPlan, requestPersistence, savePlan } from './lib/storage'
import { clearPlanFromLocation, readPlanFromLocation, shareToWhatsApp } from './lib/share'

type Pending = Plan | null

export default function App() {
  const [plan, setPlan] = useState<Plan>(loadPlan)
  const [locked, setLocked] = useState(true) // sempre abre travado
  const [dayIdx, setDayIdx] = useState(todayIndex)
  const [timer, setTimer] = useState<{ id: number; seconds: number } | null>(null)
  const [zoom, setZoom] = useState<PlanExercise | null>(null)
  const [menu, setMenu] = useState(false)
  const [info, setInfo] = useState(false)
  const [pasting, setPasting] = useState(false)
  const [picker, setPicker] = useState(false)
  const [replacing, setReplacing] = useState<string | null>(null) // uid do exercício a substituir
  const [templates, setTemplates] = useState(false)
  const [swapping, setSwapping] = useState(false)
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

  const onChange = (uid: string, patch: Partial<PlanExercise>) => {
    if (locked && patch.done === true && day.exercises.every((e) => e.uid === uid || e.done)) setCelebrate(dayIdx)
    patchExercises((l) => l.map((e) => (e.uid === uid ? { ...e, ...patch } : e)))
  }
  const onLoadChange = (uid: string, load: number | null) =>
    patchExercises((l) => l.map((e) => {
      if (e.uid !== uid || e.load === load) return e
      return { ...e, load, prevLoad: e.load != null ? e.load : e.prevLoad }
    }))
  const onMove = (from: number, to: number) =>
    patchExercises((l) => {
      const c = [...l]
      c.splice(to, 0, ...c.splice(from, 1))
      return c
    })
  // Troca só o exercício: séries, reps, descanso e carga ficam. "Ant:" era do exercício antigo.
  const onReplace = (uid: string, { exId, name, group, tip, unilateral }: PlanExercise) =>
    patchExercises((l) => l.map((e) => (e.uid === uid ? { ...e, exId, name, group, tip, unilateral, prevLoad: null, done: false } : e)))
  const onRemove = (uid: string) => {
    const pe = day.exercises.find((e) => e.uid === uid)
    if (pe) setConfirm({
      title: 'Remover exercício?', message: `"${resolveExercise(pe).name}" será removido deste dia.`,
      confirmLabel: 'Remover', danger: true, onConfirm: () => patchExercises((l) => l.filter((e) => e.uid !== uid)),
    })
  }

  const dayIsEmpty = day.exercises.length === 0 && !day.warmup && !hasCardio(day.cardio)
  const clearDay = () =>
    setConfirm({
      title: `Limpar ${DAY_META[dayIdx].long}?`, message: 'Exercícios, aquecimento e cardio deste dia serão apagados. A alteração só é gravada ao tocar em Salvar.',
      confirmLabel: 'Limpar dia', danger: true,
      onConfirm: () => patchDay({ title: '', warmup: '', cardio: emptyCardio(), exercises: [] }),
    })
  const swapDays = (to: number) => {
    const from = dayIdx
    update((p) => {
      const content = (d: Day) => ({ title: d.title, warmup: d.warmup, cardio: d.cardio, exercises: d.exercises })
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
    // Salvar: cardio escolhido exige tempo ou distância
    const bad = plan.days.findIndex((d) => hasCardio(d.cardio) && !d.cardio.minutes && !d.cardio.km)
    if (bad >= 0) {
      setDayIdx(bad)
      notify(`Cardio de ${DAY_META[bad].long}: informe o tempo (min) ou a distância (km)`)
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

  const doShare = async () => {
    setMenu(false)
    const r = await shareToWhatsApp(plan)
    if (r !== 'cancelled') notify(r === 'native' ? 'Compartilhado!' : 'Abrindo WhatsApp…')
  }

  const askReplace = (c: Pick<ConfirmState, 'title' | 'message' | 'confirmLabel' | 'danger'>, next: Plan) =>
    setConfirm({ ...c, onConfirm: () => { setPlan(next); setMenu(false); notify('Ficha atualizada') } })

  const closePending = () => { clearPlanFromLocation(); setPending(null) }
  const estimate = useMemo(() => estimateMinutes(day.exercises), [day.exercises])
  const duration = estimate + (day.cardio.type ? day.cardio.minutes ?? 0 : 0) // treino + cardio
  const doneCount = day.exercises.filter((e) => e.done).length
  const title = useMemo(() => {
    const groups = dayTitle(day.exercises)
    const long = DAY_META[dayIdx].long.toUpperCase()
    return groups ? `${long} • ${groups}` : long
  }, [dayIdx, day.exercises])

  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50 shadow-sm pb-28">
      <Header locked={locked} onToggleLock={onToggleLock} onMenu={() => setMenu(true)} />

      {/* Abas dos dias */}
      <nav aria-label="Dias da semana" className="sticky top-[68px] z-20 no-scrollbar flex gap-1.5 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2.5">
        {DAY_META.map((d, i) => {
          const n = plan.days[i].exercises.length
          const activeRest = n === 0 && hasCardio(plan.days[i].cardio)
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
              <span className="sr-only">{n > 0 ? ' (treino)' : activeRest ? ' (somente cardio)' : ' (descanso)'}</span>
            </button>
          )
        })}
      </nav>

      {/* Faixa do dia */}
      <section className="relative m-3 overflow-hidden rounded-2xl bg-navy-900 p-4 text-white shadow-md">
        <div aria-hidden className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-emerald-brand/20" />
        <div className="relative">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
            {day.exercises.length > 0 ? 'Treino do dia' : hasCardio(day.cardio) ? 'Somente cardio' : 'Descanso'}
          </p>
          <h2 className="mt-1.5 text-base font-extrabold leading-snug">{title}</h2>
          {(duration > 0 || (locked && day.warmup)) && (
            <p className="mt-2 flex items-start gap-1.5 text-[11px] text-white/80">
              <Timer size={13} aria-hidden className="mt-px shrink-0" />
              <span>{[duration > 0 && `~${duration} min`, locked && day.warmup].filter(Boolean).join(' • ')}</span>
            </p>
          )}
          {!locked && (
            <label className="mt-2 flex items-center gap-2 text-[11px]"><b className="w-20 shrink-0 text-emerald-300">Aquecimento</b>
              <TextField locked={false} value={day.warmup} onChange={(v) => patchDay({ warmup: v })} placeholder="Ex.: Mobilidade de ombro" className="text-xs text-navy-900" maxLength={60} /></label>
          )}
        </div>
      </section>

      {/* Tabela */}
      {day.exercises.length > 0 ? (
        <ExerciseTable exercises={day.exercises} locked={locked} onChange={onChange} onLoadChange={onLoadChange}
          onMove={onMove} onReplace={setReplacing} onRemove={onRemove} onZoom={setZoom} onTimer={(s) => setTimer({ id: Date.now(), seconds: s })} />
      ) : locked && (
        <div className="flex flex-col items-center gap-2 px-6 py-12 text-center text-navy-800/60">
          {hasCardio(day.cardio) ? <HeartPulse size={36} /> : <Moon size={36} />}
          <p className="text-sm font-semibold">{hasCardio(day.cardio) ? 'Somente cardio' : 'Dia de descanso'}</p>
          <p className="text-xs">Destrave o cadeado para adicionar exercícios.</p>
        </div>
      )}

      {!locked && (
        <div className="p-3">
          <button type="button" onClick={() => setPicker(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-emerald-brand py-3 text-sm font-bold text-emerald-brand-dark active:bg-emerald-brand-soft">
            <Plus size={18} /> Adicionar exercício
          </button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setSwapping(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-navy-100 py-2.5 text-xs font-bold text-navy-900 active:bg-navy-50">
              <ArrowLeftRight size={15} /> Trocar de dia
            </button>
            <button type="button" onClick={clearDay} disabled={dayIsEmpty}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 py-2.5 text-xs font-bold text-red-600 active:bg-red-50 disabled:opacity-40">
              <Eraser size={15} /> Limpar dia
            </button>
          </div>
        </div>
      )}

      {/* Progresso + reset */}
      {day.exercises.length > 0 && (
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
          <span className="font-semibold text-navy-800/70">Concluídos: <b className="text-emerald-brand-dark">{doneCount}/{day.exercises.length}</b></span>
          <button type="button" disabled={doneCount === 0}
            onClick={() => setConfirm({
              title: 'Resetar treino do dia?', message: 'Todos os checks deste dia serão desmarcados.', confirmLabel: 'Resetar',
              onConfirm: () => update((p) => ({ ...p, days: p.days.map((d, i) => (i === dayIdx ? resetDay(d) : d)) })),
            })}
            className="flex items-center gap-1.5 rounded-full border border-navy-100 px-3 py-1.5 font-bold text-navy-900 disabled:opacity-40 active:bg-navy-50">
            <RotateCcw size={13} /> Resetar Treino do Dia
          </button>
        </div>
      )}

      <CardioBlock showError={!locked} cardio={day.cardio} locked={locked} onChange={(cardio) => patchDay({ cardio })} />

      {timer && <RestTimer key={timer.id} seconds={timer.seconds} onClose={() => setTimer(null)} />}
      {zoom && <ImageModal exercise={resolveExercise(zoom)} onClose={() => setZoom(null)} />}
      {picker && <ExercisePicker onClose={() => setPicker(false)} onPick={(pe) => { patchExercises((l) => [...l, pe]); setPicker(false) }} />}
      {replacing && <ExercisePicker title="Substituir exercício" submitLabel="Substituir" onClose={() => setReplacing(null)} onPick={(pe) => { onReplace(replacing, pe); setReplacing(null) }} />}
      {swapping && <DaySwapPicker days={plan.days} fromIdx={dayIdx} onPick={swapDays} onClose={() => setSwapping(false)} />}
      {templates && (
        <TemplatePicker onClose={() => setTemplates(false)} onPick={(t) => {
          setTemplates(false)
          askReplace({ title: 'Substituir a ficha atual?', message: `Sua ficha será trocada pelo template "${t.name}". Cargas e cardio ficam vazios.`, confirmLabel: 'Substituir' }, buildPlanFromTemplate(t))
        }} />
      )}
      {pasting && <ImportLinkModal onClose={() => setPasting(false)} onImport={(p) => { setPasting(false); setPending(p) }} />}
      {info && <InfoModal onClose={() => setInfo(false)} />}
      {menu && (
        <MenuSheet onInfo={() => { setMenu(false); setInfo(true) }} onClose={() => setMenu(false)} onShare={doShare} onImport={() => { setMenu(false); setPasting(true) }}
          onTemplates={() => { setMenu(false); setTemplates(true) }}
          onClear={() => askReplace({ title: 'Apagar toda a ficha?', message: 'Todos os dias, exercícios e cargas serão apagados. Esta ação não pode ser desfeita.', confirmLabel: 'Apagar tudo', danger: true }, emptyPlan())} />
      )}
      {celebrate !== null && (
        <CelebrationModal
          dayName={DAY_META[celebrate].long}
          count={plan.days[celebrate].exercises.length}
          cardio={hasCardio(plan.days[celebrate].cardio) ? cardioLabel(plan.days[celebrate].cardio) : undefined}
          onClose={() => {
            const i = celebrate
            update((p) => ({ ...p, days: p.days.map((d, k) => (k === i ? resetDay(d) : d)) }))
            setCelebrate(null)
          }}
        />
      )}
      {confirm && <ConfirmModal state={confirm} onClose={() => setConfirm(null)} />}
      {pending && (
        <ImportModal plan={pending} onCancel={closePending}
          onReplace={() => { setPlan({ ...pending, updatedAt: Date.now() }); closePending(); notify('Ficha importada') }} />
      )}
      <div role="status" className={`pointer-events-none fixed left-1/2 top-1/2 z-[70] -translate-x-1/2 -translate-y-1/2 w-max max-w-[90vw] rounded-full text-center bg-navy-900 px-4 py-2 text-xs font-bold text-white shadow-lg transition-opacity ${toast.visible ? 'opacity-100 duration-150' : 'opacity-0 duration-500'}`}>{toast.msg}</div>
    </div>
  )
}
