import { useEffect, useState } from 'react'
import { Trophy, HeartPulse, Share2 } from 'lucide-react'
import Modal from './Modal'
import { shareWorkoutDone } from '../lib/share'
import { buildDoneImage } from '../lib/doneImage'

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
  // Gerada ao abrir: o compartilhamento precisa acontecer logo no toque (exigência do iOS)
  const [image, setImage] = useState<File | null>(null)
  useEffect(() => { void buildDoneImage(dayName).then(setImage) }, [dayName])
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
        <div className="pop-in relative p-6 text-center" role="alertdialog" aria-label="Treino concluído">
          <button type="button" onClick={() => void shareWorkoutDone(image)} aria-label="Enviar no WhatsApp" title="Enviar no WhatsApp"
            className="absolute right-3 top-3 rounded-full p-2 text-slate-400 hover:text-emerald-brand-dark active:scale-90">
            <Share2 size={18} />
          </button>
          <div className="trophy-bounce mx-auto mb-4 mt-2 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-brand-soft text-emerald-brand-dark">
            <Trophy size={32} />
          </div>
          <h2 className="font-brand text-2xl font-extrabold text-navy-900">Parabéns!</h2>
          <p className="mt-1 text-sm text-slate-500">
            Treino de {dayName.toLowerCase()} concluído · {count} {count === 1 ? 'exercício' : 'exercícios'}
          </p>
          {cardio && (
            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-brand-dark">
              <HeartPulse size={14} /> Falta só o cardio: {cardio}
            </p>
          )}
          <button type="button" onClick={onClose} className="mt-6 w-full rounded-xl bg-navy-900 py-3 text-sm font-bold text-white active:scale-[0.98]">
            Concluir
          </button>
        </div>
      </Modal>
    </>
  )
}
