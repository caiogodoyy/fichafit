import { useState } from 'react'
import Modal from './Modal'
import { TEMPLATES, type Template } from '../data/templates'

interface Props {
  onPick: (t: Template) => void
  onClose: () => void
}

export default function TemplatePicker({ onPick, onClose }: Props) {
  const [sel, setSel] = useState<Template>(TEMPLATES[0])
  return (
    <Modal title="Escolher template" onClose={onClose} variant="center">
      <p className="px-4 text-[13px] text-slate-500">Substitui a ficha atual por uma semana pronta.</p>
      <ul className="flex flex-col gap-2 p-4">
        {TEMPLATES.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => setSel(t)} aria-pressed={sel.id === t.id}
              className={`flex w-full flex-col gap-0.5 rounded-xl border px-3 py-2.5 text-left ${sel.id === t.id ? 'border-emerald-brand bg-emerald-soft/30' : 'border-slate-200 bg-white'}`}>
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{t.name}</span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{t.frequency}</span>
              </span>
              <span className="text-[12px] leading-snug text-slate-500">{t.description}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="px-4 pb-4">
        <button type="button" onClick={() => onPick(sel)} className="min-h-12 w-full rounded-xl bg-navy-900 text-sm font-semibold text-white active:scale-[0.98]">Aplicar template</button>
        <p className="mt-2 text-center text-[11px] text-slate-400">Depois é só destravar e ajustar as cargas.</p>
      </div>
    </Modal>
  )
}
