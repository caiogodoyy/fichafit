import { useEffect, useState } from 'react'
import { Trophy, Share2, X } from 'lucide-react'
import Modal from './Modal'
import { shareWorkoutDone } from '../lib/share'
import { buildDoneImage } from '../lib/doneImage'

interface Props {
  dayName: string
  /** Título do dia (ex.: SUPERIOR); vazio se não houver */
  title: string
  count: number
  sets: number
  /** Havia cardio no dia */
  hasCardio: boolean
  onClose: () => void
}

const COLORS = ['#10b981', '#0f172a', '#fbbf24', '#38bdf8', '#34d399', '#f472b6']

export default function CelebrationModal({ dayName, title, count, sets, hasCardio, onClose }: Props) {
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
          <button type="button" onClick={onClose} aria-label="Fechar"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900 active:scale-90">
            <X size={20} />
          </button>
          <div className="trophy-bounce mx-auto mb-4 mt-2 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-soft text-emerald-brand-dark">
            <Trophy size={32} />
          </div>
          <h2 className="font-headline text-2xl font-bold tracking-tight text-navy-900">Parabéns, treino feito!</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            {[
              `${title || dayName} concluído`,
              count > 0 && `${count} ${count === 1 ? 'exercício' : 'exercícios'}`,
              count > 0 && `${sets} ${sets === 1 ? 'série' : 'séries'}`,
              hasCardio && 'cardio',
            ].filter(Boolean).join(' · ')}
          </p>
          <button type="button" onClick={() => void shareWorkoutDone(image)}
            className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-soft/60 text-[13px] font-semibold text-navy-900 active:scale-[0.98]">
            <Share2 size={16} /> Enviar no WhatsApp
          </button>
        </div>
      </Modal>
    </>
  )
}
