import { useEffect, useRef, useState } from 'react'

interface Props {
  seconds: number
  name: string
  onClose: () => void
}

// <audio> (e não Web Audio) toca mesmo com a chave de silencioso do iPhone ligada.
// Um único elemento, "destravado" num toque do usuário (exigência do iOS/Chrome).
// O destravamento toca um clipe SILENCIOSO e só depois troca para o bipe: no iOS o
// `muted` não garantia silêncio e o bipe saía no primeiro toque ao abrir o app.
const BEEP_URL = `${import.meta.env.BASE_URL}sounds/timer-end.wav`
const SILENT_URL = 'data:audio/wav;base64,UklGRgwEAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YegDAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'
const alarm = new Audio(SILENT_URL)
let unlocked = false
let unlocking = false

function useBeepSource() {
  if (!alarm.src.endsWith('sounds/timer-end.wav')) { alarm.src = BEEP_URL; alarm.load() }
}

/** Chamar de dentro do toque que inicia o descanso. Só age uma vez: toques seguidos não podem se atropelar. */
export function unlockAlarm() {
  if (unlocked || unlocking) return
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'playback'
    unlocking = true
    alarm.play().then(
      () => { alarm.pause(); unlocked = true; useBeepSource() },
      () => { /* tenta de novo no próximo toque */ },
    ).finally(() => { unlocking = false })
  } catch { unlocking = false /* sem áudio */ }
}

function beep() {
  try {
    useBeepSource()
    alarm.currentTime = 0
    void alarm.play().catch(() => { /* bloqueado pelo navegador */ })
  } catch { /* sem áudio */ }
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

  // Mantém a tela ligada enquanto o descanso corre; o navegador solta o lock ao
  // sair do app, então pedimos de novo quando a página volta a ficar visível.
  useEffect(() => {
    if (finished || !navigator.wakeLock) return
    let lock: WakeLockSentinel | null = null
    let active = true
    const request = () => {
      navigator.wakeLock.request('screen').then((l) => {
        if (active) lock = l
        else void l.release()
      }, () => { /* sem permissão ou economia de bateria */ })
    }
    const onVisible = () => { if (document.visibilityState === 'visible') request() }
    request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release()
    }
  }, [finished])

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
