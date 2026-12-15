import { useState, type FormEvent } from 'react'
import { Download, Copy, Check } from 'lucide-react'
import Modal from './Modal'
import { buildShareUrl, readPlanFromText } from '../lib/share'
import type { Plan } from '../lib/types'

interface Props {
  plan: Plan
  onImport: (plan: Plan) => void
  onClose: () => void
}

/** Exportar (copiar o link) e importar (colar um link). Importar substitui a ficha: pede um segundo toque, em mensagem, sem popup. */
export default function ImportLinkModal({ plan, onImport, onClose }: Props) {
  const url = buildShareUrl(plan)
  const [copied, setCopied] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState(false)
  const [armed, setArmed] = useState(false) // link válido, aguardando o segundo toque

  const copy = async () => {
    try { await navigator.clipboard.writeText(url) } catch { return }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const p = readPlanFromText(text)
    if (!p) { setError(true); setArmed(false); return }
    if (!armed) { setArmed(true); return }
    onImport(p)
  }

  return (
    <Modal title="Exportar ou importar link" onClose={onClose} variant="center">
      <div className="px-4 pb-5">
        <p className="text-[13px] text-slate-500">Sem login: sua ficha viaja direto no link.</p>

        <h3 className="mt-4 text-xs font-semibold">Exportar sua ficha</h3>
        <div className="mt-1.5 flex gap-2">
          <input readOnly value={url} aria-label="Link da sua ficha" onFocus={(e) => e.currentTarget.select()}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 outline-none" />
          <button type="button" onClick={() => void copy()}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-xs font-semibold active:bg-slate-100">
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>

        <form onSubmit={submit}>
          <h3 className="mt-4 text-xs font-semibold">Importar ficha por link</h3>
          <div className="mt-1.5 flex gap-2">
            <input value={text} onChange={(e) => { setText(e.target.value); setError(false); setArmed(false) }}
              placeholder="Cole aqui o link recebido…" aria-label="Link da ficha a importar"
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-base outline-none focus:border-emerald-brand" />
            <button type="submit" disabled={!text.trim()} aria-label="Importar"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white active:scale-95 disabled:opacity-40 ${armed ? 'bg-emerald-brand-dark' : 'bg-navy-900'}`}>
              <Download size={18} />
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-xs font-semibold text-red-600">Link inválido. Copie o link completo.</p>}
          {armed && (
            <p role="status" className="mt-2 rounded-lg bg-emerald-soft/60 px-3 py-2 text-xs text-emerald-900">
              Ficha encontrada. Importar substitui a sua ficha atual: toque em importar de novo para confirmar.
            </p>
          )}
        </form>
      </div>
    </Modal>
  )
}
