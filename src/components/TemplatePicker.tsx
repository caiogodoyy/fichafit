import { ChevronRight } from 'lucide-react'
import Modal from './Modal'
import { TEMPLATES, type Template } from '../data/templates'

interface Props {
  onPick: (t: Template) => void
  onClose: () => void
}

export default function TemplatePicker({ onPick, onClose }: Props) {
  return (
    <Modal title="Carregar template" onClose={onClose}>
      <ul>
        {TEMPLATES.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => onPick(t)}
              className="flex w-full items-center gap-3 border-b border-navy-100 px-4 py-3 text-left active:bg-navy-50">
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="text-sm font-extrabold">{t.name}</span>
                  <span className="shrink-0 rounded-full bg-emerald-brand-soft px-2 py-0.5 text-[10px] font-bold text-emerald-brand-dark">{t.frequency}</span>
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-navy-800/65">{t.description}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-navy-800/40" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="px-4 py-3 text-[10px] text-navy-800/50">Os templates trazem séries, reps e descanso sugeridos. Depois é só destravar e ajustar as cargas.</p>
    </Modal>
  )
}
