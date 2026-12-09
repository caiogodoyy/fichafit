import { Link2, MessageCircle, LayoutList, Trash2 } from 'lucide-react'
import Modal from './Modal'

interface Props {
  onClose: () => void
  onShare: () => void
  onCopy: () => void
  onTemplates: () => void
  onClear: () => void
}

export default function MenuSheet({ onClose, onShare, onCopy, onTemplates, onClear }: Props) {
  const Item = ({ icon, label, hint, onClick, danger }: { icon: React.ReactNode; label: string; hint?: string; onClick: () => void; danger?: boolean }) => (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 border-b border-navy-100 px-4 py-3.5 text-left active:bg-navy-50 ${danger ? 'text-red-600' : ''}`}>
      <span className={danger ? '' : 'text-emerald-brand-dark'}>{icon}</span>
      <span><span className="block text-sm font-bold">{label}</span>{hint && <span className="block text-[11px] text-navy-800/60">{hint}</span>}</span>
    </button>
  )
  return (
    <Modal title="Opções" onClose={onClose}>
      <Item icon={<MessageCircle size={20} />} label="Compartilhar / Salvar no WhatsApp" hint="Envia um link com toda a ficha (inclui cargas)" onClick={onShare} />
      <Item icon={<Link2 size={20} />} label="Copiar link" hint="Copia o link da ficha para você guardar onde preferir" onClick={onCopy} />
      <Item icon={<LayoutList size={20} />} label="Carregar template" hint="Escolha um modelo pronto (ABC, PPL, Upper/Lower…)" onClick={onTemplates} />
      <Item icon={<Trash2 size={20} />} label="Apagar tudo" hint="Cria uma ficha vazia" onClick={onClear} danger />
      <p className="px-4 py-3 text-[10px] text-navy-800/50">FichaFit funciona 100% offline. Seus dados ficam só neste aparelho — guarde o link da ficha para não perdê-los.</p>
    </Modal>
  )
}
