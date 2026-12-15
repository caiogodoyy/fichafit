import { useState } from 'react'
import { Dumbbell } from 'lucide-react'
import Modal from './Modal'
import { imgUrl } from './ExerciseThumb'
import type { Exercise } from '../data/exercises'

export default function ImageModal({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const [failed, setFailed] = useState(!exercise.imagePath)
  return (
    <Modal title={exercise.name} onClose={onClose} variant="center">
      <div className="px-4 pb-5">
        <span className="inline-block rounded-full bg-emerald-soft px-2.5 py-0.5 text-xs font-semibold text-emerald-900">{exercise.muscleGroup}</span>
        <div className="mx-auto mt-3 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          {failed ? (
            <div className="text-center text-navy-900/40"><Dumbbell size={64} className="mx-auto" /><p className="mt-2 text-xs">Imagem não disponível</p></div>
          ) : (
            <img src={imgUrl(exercise.imagePath)} alt={exercise.name} className="h-full w-full object-contain" onError={() => setFailed(true)} />
          )}
        </div>
        {exercise.tip && <p className="mt-3 text-sm leading-relaxed text-slate-600">{exercise.tip}</p>}
      </div>
    </Modal>
  )
}
