import { useEffect, useState } from 'react'
import { Trophy, HeartPulse } from 'lucide-react'
import Modal from './Modal'

interface Props {
  dayName: string
  count: number
  cardio?: string
  onClose: () => void
}

const COLORS = ['#10b981', '#0f172a', '#fbbf24', '#38bdf8', '#34d399', '#f472b6']

export default function CelebrationModal({ dayName, count, cardio, onClose }: Props) {
  const [pieces] = useState(() =>
    Array.from({ length: 36 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2.2 + Math.random() * 1.8,
      drift: `${(Math.random() - 0.5) * 120}px`,
      color: COLORS[i % COLORS.length],
    })),
  )
  useEffect(() => { navigator.vibrate?.([120, 60, 120, 60, 300]) }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[65] overflow-hidden" aria-hidden>
        {pieces.map((p, i) => (
          <span key={i} className="confetti-piece"
            style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`, ['--drift' as string]: p.drift }} />
        ))}
      </div>
      <Modal onClose={onClose} variant="center">
        <div className="pop-in p-6 text-center" role="alertdialog" aria-label="Treino concluído">
          <div className="trophy-bounce mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-brand text-white shadow-lg">
            <Trophy size={42} />
          </div>
          <h2 className="text-2xl font-extrabold text-navy-900">Parabéns! 🎉</h2>
          <p className="mt-1 text-sm font-semibold text-navy-800/80">
            Você concluiu o treino de {dayName.toLowerCase()}: {count} {count === 1 ? 'exercício' : 'exercícios'} feitos.
          </p>
          {cardio && (
            <p className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-brand-soft px-3 py-2 text-xs font-bold text-emerald-brand-dark">
              <HeartPulse size={14} /> Falta só o cardio: {cardio}
            </p>
          )}
          <button type="button" onClick={onClose} className="mt-5 w-full rounded-xl bg-navy-900 py-3 text-sm font-bold text-white active:scale-[0.98]">
            Valeu! Resetar treino do dia
          </button>
        </div>
      </Modal>
    </>
  )
}
