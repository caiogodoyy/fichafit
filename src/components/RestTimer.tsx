import { useEffect, useRef, useState } from 'react'

interface Props {
  seconds: number
  name: string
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

/** Barra de descanso flutuante. Use `key` para reiniciar. */
export default function RestTimer({ seconds, name, onClose }: Props) {
  const [total, setTotal] = useState(seconds)
  const [left, setLeft] = useState(seconds)
  const endRef = useRef(Date.now() + seconds * 1000)
  const finished = left <= 0

  useEffect(() => {
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining <= 0) {
        window.clearInterval(id)
        beep()
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [])

  const add = () => {
    const n = left + 15
    setLeft(n)
    setTotal((t) => Math.max(t, n))
    endRef.current = Date.now() + n * 1000
  }
  const pct = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0
  const R = 18
  const C = 2 * Math.PI * R

  return (
    <div role="timer" aria-live="off" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 safe-bottom px-4">
      <div className={`pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-white shadow-[0_10px_28px_rgba(15,23,42,0.28)] ${finished ? 'bg-emerald-brand-dark' : 'bg-navy-900'}`}>
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 44 44" aria-hidden>
            <circle cx="22" cy="22" r={R} fill="none" stroke="#334155" strokeWidth="3.5" />
            <circle cx="22" cy="22" r={R} fill="none" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
          </svg>
          <span className="relative text-xs font-semibold tabular-nums">{fmt(left)}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">{finished ? 'Descanso concluído!' : 'Descanso'}</p>
          <p className="truncate text-[13px] text-slate-200">{name}</p>
        </div>
        {!finished && (
          <button type="button" onClick={add} className="min-h-11 rounded-xl bg-white/15 px-3 text-xs font-semibold tabular-nums active:scale-95">+15s</button>
        )}
        <button type="button" onClick={onClose} className="min-h-11 rounded-xl bg-emerald-brand px-4 text-xs font-semibold text-navy-900 active:scale-95">
          {finished ? 'Ok' : 'Pular'}
        </button>
      </div>
    </div>
  )
}
