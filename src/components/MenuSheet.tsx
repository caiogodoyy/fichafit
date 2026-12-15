import { ChevronRight, Info, LayoutList, Link2, Trash2, type LucideIcon } from 'lucide-react'

interface Props {
  onClose: () => void
  onLink: () => void
  onTemplates: () => void
  onClear: () => void
  onInfo: () => void
}

/** Menu suspenso ancorado no canto do cabeçalho. */
export default function MenuSheet({ onClose, onLink, onTemplates, onClear, onInfo }: Props) {
  const Item = ({ icon: Icon, label, onClick, danger }: { icon: LucideIcon; label: string; onClick: () => void; danger?: boolean }) => (
    <button type="button" onClick={onClick} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left active:bg-slate-100">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${danger ? 'bg-red-100 text-red-600' : 'bg-emerald-soft text-emerald-900'}`}>
        <Icon size={18} aria-hidden />
      </span>
      <span className={`flex-1 text-sm font-semibold ${danger ? 'text-red-600' : ''}`}>{label}</span>
      {!danger && <ChevronRight size={16} className="text-slate-400" aria-hidden />}
    </button>
  )
  return (
    <div className="fixed inset-0 z-[60]" onClick={onClose} role="presentation">
      <div role="menu" aria-label="Menu" onClick={(e) => e.stopPropagation()}
        className="absolute right-4 top-[60px] w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
        <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>
        <Item icon={Link2} label="Exportar ou importar link" onClick={onLink} />
        <Item icon={LayoutList} label="Templates" onClick={onTemplates} />
        <Item icon={Info} label="Como usar" onClick={onInfo} />
        <div className="my-1 border-t border-slate-200" />
        <Item icon={Trash2} label="Apagar tudo" onClick={onClear} danger />
      </div>
    </div>
  )
}
