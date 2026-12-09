import { ClipboardPaste, MessageCircle, LayoutList, Trash2, Info, type LucideIcon } from 'lucide-react'
import Modal from './Modal'

interface Props {
  onClose: () => void
  onShare: () => void
  onImport: () => void
  onTemplates: () => void
  onClear: () => void
  onInfo: () => void
}

export default function MenuSheet({ onClose, onShare, onImport, onTemplates, onClear, onInfo }: Props) {
  const Item = ({ icon: Icon, label, hint, onClick, danger }: { icon: LucideIcon; label: string; hint: string; onClick: () => void; danger?: boolean }) => (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left active:bg-navy-50">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-red-50 text-red-600' : 'bg-emerald-brand-soft text-emerald-brand-dark'}`}>
        <Icon size={18} aria-hidden />
      </span>
      <span>
        <span className={`block text-sm font-bold ${danger ? 'text-red-600' : ''}`}>{label}</span>
        <span className="block text-xs text-slate-500">{hint}</span>
      </span>
    </button>
  )
  return (
    <Modal title="Opções" onClose={onClose}>
      <div className="p-2">
        <Item icon={MessageCircle} label="Compartilhar no WhatsApp" hint="Envie sua ficha por link" onClick={onShare} />
        <Item icon={ClipboardPaste} label="Importar link" hint="Cole o link de uma ficha" onClick={onImport} />
        <Item icon={LayoutList} label="Carregar template" hint="Comece de um modelo pronto" onClick={onTemplates} />
        <Item icon={Info} label="Como usar" hint="Instale e compartilhe" onClick={onInfo} />
        <Item icon={Trash2} label="Apagar tudo" hint="Recomece com a ficha vazia" onClick={onClear} danger />
      </div>
    </Modal>
  )
}
