import { useEffect, useRef, useState } from 'react'
import { Pause, Play, X, Plus, Minus } from 'lucide-react'

interface Props {
  seconds: number
  onClose: () => void
}

function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = 880
      g.gain.value = 0.2
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + t)
      o.stop(ctx.currentTime + t + 0.15)
    })
  } catch { /* sem áudio */ }
  navigator.vibrate?.([200, 100, 200, 100, 400])
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Cronômetro regressivo flutuante. Use `key` para reiniciar. */
export default function RestTimer({ seconds, onClose }: Props) {
  const [total, setTotal] = useState(seconds)
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(true)
  const endRef = useRef(Date.now() + seconds * 1000)
  const finished = left <= 0

  useEffect(() => {
    if (!running) return
    endRef.current = Date.now() + left * 1000
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining <= 0) {
        window.clearInterval(id)
        setRunning(false)
        beep()
      }
    }, 250)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const adjust = (d: number) => {
    const n = Math.max(0, left + d)
    setLeft(n)
    setTotal((t) => Math.max(t, n))
    endRef.current = Date.now() + n * 1000
    if (n > 0 && !running) setRunning(true)
  }
  const pct = total > 0 ? Math.max(0, Math.min(100, (left / total) * 100)) : 0

  return (
    <div role="timer" aria-live="off" className="fixed inset-x-0 bottom-0 z-50 safe-bottom px-3 pointer-events-none">
      <div className={`pointer-events-auto mx-auto max-w-md overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10 ${finished ? 'bg-emerald-brand' : 'bg-navy-900'} text-white`}>
        <div className="h-1 bg-white/20"><div className="h-full bg-white/90 transition-[width] duration-300" style={{ width: `${pct}%` }} /></div>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <div className="flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest opacity-70">{finished ? 'Descanso concluído!' : 'Descanso'}</p>
            <p className="text-3xl font-extrabold tabular-nums leading-none">{fmt(left)}</p>
          </div>
          <button type="button" onClick={() => adjust(-15)} aria-label="Menos 15 segundos" className="flex items-center rounded-full bg-white/15 px-2.5 py-2 text-xs font-bold active:scale-95"><Minus size={14} />15</button>
          <button type="button" onClick={() => adjust(15)} aria-label="Mais 15 segundos" className="flex items-center rounded-full bg-white/15 px-2.5 py-2 text-xs font-bold active:scale-95"><Plus size={14} />15</button>
          {!finished && (
            <button type="button" onClick={() => setRunning((r) => !r)} aria-label={running ? 'Pausar' : 'Continuar'} className="rounded-full bg-emerald-brand p-2.5 active:scale-95">
              {running ? <Pause size={18} /> : <Play size={18} />}
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Fechar cronômetro" className="rounded-full bg-white/15 p-2.5 active:scale-95"><X size={18} /></button>
        </div>
      </div>
    </div>
  )
}
