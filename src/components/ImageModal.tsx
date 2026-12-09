import { useState } from 'react'
import { Dumbbell } from 'lucide-react'
import Modal from './Modal'
import { imgUrl } from './ExerciseThumb'
import type { Exercise } from '../data/exercises'

export default function ImageModal({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const [failed, setFailed] = useState(!exercise.imagePath)
  return (
    <Modal title={exercise.name} onClose={onClose} variant="center">
      <div className="p-4">
        <div className="mx-auto flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-navy-50">
          {failed ? (
            <div className="text-center text-navy-900/40"><Dumbbell size={64} className="mx-auto" /><p className="mt-2 text-xs">Imagem não disponível</p></div>
          ) : (
            <img src={imgUrl(exercise.imagePath)} alt={exercise.name} className="h-full w-full object-contain" onError={() => setFailed(true)} />
          )}
        </div>
        <p className="mt-3 text-sm"><span className="font-bold text-emerald-brand-dark">{exercise.muscleGroup}</span>{exercise.tip && <> · {exercise.tip}</>}</p>
      </div>
    </Modal>
  )
}
