import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import { readPlanFromText } from '../lib/share'
import type { Plan } from '../lib/types'

export default function ImportLinkModal({ onImport, onClose }: { onImport: (plan: Plan) => void; onClose: () => void }) {
  const [text, setText] = useState('')
  const [error, setError] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const plan = readPlanFromText(text)
    if (plan) onImport(plan)
    else setError(true)
  }

  return (
    <Modal title="Importar link" onClose={onClose} variant="center">
      <form onSubmit={submit} className="p-4">
        <input value={text} onChange={(e) => { setText(e.target.value); setError(false) }} placeholder="Cole o link aqui" aria-label="Link da ficha"
          className="w-full rounded-lg border border-navy-100 px-3 py-2.5 text-base outline-none focus:border-emerald-brand focus:ring-1 focus:ring-emerald-brand" />
        {error && <p role="alert" className="mt-2 text-xs font-semibold text-red-600">Link inválido. Copie o link completo.</p>}
        <button type="submit" disabled={!text.trim()}
          className="mt-3 w-full rounded-xl bg-navy-900 py-3 text-sm font-bold text-white active:scale-[0.98] disabled:opacity-40">Importar</button>
      </form>
    </Modal>
  )
}
