import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus, RotateCcw, Moon, ArrowLeftRight, Eraser } from 'lucide-react'
import Header from './components/Header'
import { TextField } from './components/Field'
import ExerciseTable from './components/ExerciseTable'
import RestTimer from './components/RestTimer'
import ImageModal from './components/ImageModal'
import ImportModal from './components/ImportModal'
import MenuSheet from './components/MenuSheet'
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
import { emptyCardio, emptyPlan, hasCardio, resetDay, resolveExercise, todayIndex } from './lib/plan'
import { loadPlan, requestPersistence, savePlan } from './lib/storage'
import { clearPlanFromLocation, copyShareLink, readPlanFromLocation, shareToWhatsApp } from './lib/share'

type Pending = Plan | null

export default function App() {
  const [plan, setPlan] = useState<Plan>(loadPlan)
  const [locked, setLocked] = useState(true) // sempre abre travado
  const [dayIdx, setDayIdx] = useState(todayIndex)
  const [timer, setTimer] = useState<{ id: number; seconds: number } | null>(null)
  const [zoom, setZoom] = useState<PlanExercise | null>(null)
  const [menu, setMenu] = useState(false)
  const [picker, setPicker] = useState(false)
  const [templates, setTemplates] = useState(false)
  const [swapping, setSwapping] = useState(false)
  const [pending, setPending] = useState<Pending>(() => {
    const p = readPlanFromLocation()
    return p ?? null
  })
  const [celebrate, setCelebrate] = useState<number | null>(null) // índice do dia concluído
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef<number>(0)

  const notify = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2800)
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
  const onMove = (uid: string, dir: -1 | 1) =>
    patchExercises((l) => {
      const i = l.findIndex((e) => e.uid === uid)
      const j = i + dir
      if (i < 0 || j < 0 || j >= l.length) return l
      const c = [...l]
      ;[c[i], c[j]] = [c[j], c[i]]
      return c
    })
  const onRemove = (uid: string) => {
    const pe = day.exercises.find((e) => e.uid === uid)
    if (pe) setConfirm({
      title: 'Remover exercício?', message: `"${resolveExercise(pe).name}" será removido deste dia.`,
      confirmLabel: 'Remover', danger: true, onConfirm: () => patchExercises((l) => l.filter((e) => e.uid !== uid)),
    })
  }

  const dayIsEmpty = day.exercises.length === 0 && !day.title && !day.warmup && !hasCardio(day.cardio)
  const clearDay = () =>
    setConfirm({
      title: `Limpar ${DAY_META[dayIdx].long}?`, message: 'Exercícios, grupamento, aquecimento e cardio deste dia serão apagados. A alteração só é gravada ao tocar em Salvar.',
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
    notify('Alterações salvas 🔒')
    setLocked(true)
  }

  // Campos numéricos só confirmam ao perder o foco (no iOS, tocar num botão não tira o foco).
  // Força o blur e executa depois, já com o estado atualizado.
  const toggleRef = useRef(toggleLock)
  toggleRef.current = toggleLock
  const onToggleLock = () => {
    const a = document.activeElement
    if (a instanceof HTMLInputElement) {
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

  const doCopy = async () => {
    setMenu(false)
    notify((await copyShareLink(plan)) ? 'Link copiado!' : 'Não foi possível copiar')
  }

  const closePending = () => { clearPlanFromLocation(); setPending(null) }
  const estimate = useMemo(() => estimateMinutes(day.exercises), [day.exercises])
  const doneCount = day.exercises.filter((e) => e.done).length
  const title = useMemo(() => {
    const long = DAY_META[dayIdx].long.toUpperCase()
    return day.title.trim() ? `${long} • ${day.title.toUpperCase()}` : long
  }, [dayIdx, day.title])

  return (
    <div className="mx-auto min-h-screen max-w-md bg-white shadow-sm pb-28">
      <Header locked={locked} onToggleLock={onToggleLock} onMenu={() => setMenu(true)} />

      {/* Abas dos dias */}
      <nav aria-label="Dias da semana" className="sticky top-[60px] z-20 no-scrollbar flex gap-1.5 overflow-x-auto bg-white px-3 py-2 border-b border-navy-100">
        {DAY_META.map((d, i) => {
          const n = plan.days[i].exercises.length
          const activeRest = n === 0 && hasCardio(plan.days[i].cardio)
          const sel = i === dayIdx
          const style = n > 0
            ? sel ? 'bg-emerald-brand text-white shadow ring-2 ring-emerald-brand/30' : 'bg-navy-900 text-white'
            : activeRest
              ? sel ? 'bg-sky-500 text-white shadow ring-2 ring-sky-300' : 'border border-sky-300 bg-sky-50 text-sky-700'
              : sel ? 'bg-slate-400 text-white shadow ring-2 ring-slate-300' : 'border border-dashed border-slate-300 bg-slate-50 text-slate-400'
          return (
            <button key={d.key} type="button" onClick={() => setDayIdx(i)} aria-current={i === dayIdx}
              className={`relative min-w-[3.1rem] flex-1 rounded-lg px-2 py-2 text-xs font-bold transition active:scale-95 ${style}`}>
              {d.short}
              {i === todayIndex() && <span className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${n > 0 ? 'bg-emerald-300' : activeRest ? 'bg-sky-500' : 'bg-slate-400'}`} aria-label="hoje" />}
              <span className="sr-only">{n > 0 ? ' (treino)' : activeRest ? ' (descanso ativo)' : ' (descanso)'}</span>
            </button>
          )
        })}
      </nav>

      {/* Faixa do dia */}
      <section className="bg-navy-900 px-3 py-2.5 text-white">
        {locked ? (
          <h2 className="text-[13px] font-extrabold tracking-wide">{title}</h2>
        ) : (
          <div>
            <p className="text-[10px] font-bold tracking-wide opacity-70">{DAY_META[dayIdx].long.toUpperCase()} • GRUPAMENTO</p>
            <TextField locked={false} value={day.title} onChange={(v) => patchDay({ title: v })} placeholder="Ex.: Peito, Ombros & Tríceps" className="text-sm font-bold text-navy-900" />
          </div>
        )}
        <div className={`mt-1.5 text-[11px] ${locked ? 'flex flex-wrap gap-x-3 gap-y-0.5 text-white/85' : 'grid grid-cols-1 gap-1.5'}`}>
          {estimate > 0 && <span><b className="text-emerald-300">Duração:</b> ~{estimate} min</span>}
          {locked ? (
            day.warmup && <span><b className="text-emerald-300">Aquecimento:</b> {day.warmup}</span>
          ) : (
            <label className="flex items-center gap-2"><b className="w-20 shrink-0 text-emerald-300">Aquecimento</b>
              <TextField locked={false} value={day.warmup} onChange={(v) => patchDay({ warmup: v })} placeholder="Ex.: Mobilidade de ombro" className="text-xs text-navy-900" maxLength={60} /></label>
          )}
        </div>
      </section>

      {/* Tabela */}
      {day.exercises.length > 0 ? (
        <ExerciseTable exercises={day.exercises} locked={locked} onChange={onChange} onLoadChange={onLoadChange}
          onMove={onMove} onRemove={onRemove} onZoom={setZoom} onTimer={(s) => setTimer({ id: Date.now(), seconds: s })} />
      ) : (
        <div className="flex flex-col items-center gap-2 px-6 py-12 text-center text-navy-800/60">
          <Moon size={36} />
          <p className="text-sm font-semibold">{hasCardio(day.cardio) ? 'Descanso ativo' : 'Dia de descanso'}</p>
          <p className="text-xs">{locked ? 'Destrave o cadeado para adicionar exercícios.' : 'Adicione exercícios abaixo.'}</p>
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
      {swapping && <DaySwapPicker days={plan.days} fromIdx={dayIdx} onPick={swapDays} onClose={() => setSwapping(false)} />}
      {templates && (
        <TemplatePicker onClose={() => setTemplates(false)} onPick={(t) => {
          setTemplates(false)
          askReplace({ title: 'Substituir a ficha atual?', message: `Sua ficha será trocada pelo template "${t.name}". Cargas e cardio ficam vazios.`, confirmLabel: 'Substituir' }, buildPlanFromTemplate(t))
        }} />
      )}
      {menu && (
        <MenuSheet onClose={() => setMenu(false)} onShare={doShare} onCopy={doCopy}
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
      {toast && <div role="status" className="fixed left-1/2 top-20 z-[70] -translate-x-1/2 rounded-full bg-navy-900 px-4 py-2 text-xs font-bold text-white shadow-lg">{toast}</div>}
    </div>
  )
}
