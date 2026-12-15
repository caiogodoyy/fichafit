import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'

export interface ConfirmState {
  title: string
  message: string
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void
}

export default function ConfirmModal({ state, onClose }: { state: ConfirmState; onClose: () => void }) {
  return (
    <Modal onClose={onClose} variant="center">
      <div className="p-5 text-center">
        <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${state.danger ? 'bg-red-100 text-red-600' : 'bg-emerald-brand-soft text-emerald-brand-dark'}`}>
          <AlertTriangle size={26} />
        </div>
        <h2 className="text-xl font-bold tracking-tight">{state.title}</h2>
        <p className="mt-1 text-sm text-navy-800/80">{state.message}</p>
        <div className="mt-4 space-y-1">
          <button
            type="button"
            onClick={() => { state.onConfirm(); onClose() }}
            className={`min-h-12 w-full rounded-xl text-sm font-semibold text-white active:scale-[0.98] ${state.danger ? 'bg-red-600' : 'bg-navy-900'}`}
          >
            {state.confirmLabel}
          </button>
          <button type="button" onClick={onClose} className="min-h-9 w-full rounded-xl text-sm font-semibold text-slate-500">Cancelar</button>
        </div>
      </div>
    </Modal>
  )
}
