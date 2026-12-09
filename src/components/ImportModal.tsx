import { FileDown } from 'lucide-react'
import Modal from './Modal'
import type { Plan } from '../lib/types'

interface Props {
  plan: Plan
    onReplace: () => void
  onCancel: () => void
}

export default function ImportModal({ plan, onReplace, onCancel }: Props) {
  const days = plan.days.filter((d) => d.exercises.length > 0).length
  const total = plan.days.reduce((n, d) => n + d.exercises.length, 0)
  return (
    <Modal onClose={onCancel} variant="center">
      <div className="p-5 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-brand-soft text-emerald-brand-dark"><FileDown size={26} /></div>
        <h2 className="text-lg font-extrabold">Ficha de treino detectada!</h2>
        <p className="mt-1 text-sm text-navy-800/80">Deseja importar e salvar neste aparelho?</p>
        <p className="mt-3 rounded-lg bg-navy-50 px-3 py-2 text-xs">
          {total} exercícios em {days} {days === 1 ? 'dia' : 'dias'}
        </p>
        <div className="mt-4 space-y-2">
          <button type="button" onClick={onReplace} className="w-full rounded-xl bg-navy-900 py-3 text-sm font-bold text-white active:scale-[0.98]">Importar e substituir minha ficha</button>
          <button type="button" onClick={onCancel} className="w-full rounded-xl py-2.5 text-sm font-semibold text-navy-800/70">Cancelar</button>
        </div>
        <p className="mt-2 text-[10px] text-navy-800/60">Sua ficha atual neste aparelho será substituída.</p>
      </div>
    </Modal>
  )
}
