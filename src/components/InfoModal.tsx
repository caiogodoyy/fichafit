import { Check, ChevronRight, Link2, Menu, Share, ShieldCheck, Smartphone, SquarePlus, WifiOff, type LucideIcon } from 'lucide-react'
import Modal from './Modal'

type Item = [LucideIcon, string]

const STEPS: Item[] = [[Share, 'Compartilhar'], [SquarePlus, 'Tela de Início'], [Check, 'Adicionar']]
const WHY: Item[] = [[Smartphone, 'Vira app'], [WifiOff, 'Sem internet'], [ShieldCheck, 'Ficha protegida']]
const SHARE: Item[] = [[Menu, 'Menu'], [Link2, 'Envie o link']]

function Row({ items, arrows }: { items: Item[]; arrows?: boolean }) {
  return (
    <ol className="mt-3 flex items-start justify-center gap-1">
      {items.map(([Icon, label], i) => (
        <li key={label} className="flex items-start gap-1">
          {arrows && i > 0 && <ChevronRight size={16} aria-hidden className="mt-3.5 text-slate-300" />}
          <span className="flex w-20 flex-col items-center gap-1.5 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-soft text-emerald-900">
              <Icon size={20} aria-hidden />
            </span>
            <span className="text-[11px] font-semibold leading-tight text-navy-800">{label}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

const heading = 'text-center text-[15px] font-semibold'
const note = 'mt-3 text-center text-xs text-slate-500'

export default function InfoModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Como usar" onClose={onClose}>
      <div className="divide-y divide-slate-200 px-4">
        <section className="py-5">
          <h3 className={heading}>Instale no iPhone (Safari)</h3>
          <Row items={STEPS} arrows />
        </section>
        <section className="py-5">
          <h3 className={heading}>Por quê?</h3>
          <Row items={WHY} />
          <p className={note}>Instale antes de montar sua ficha.</p>
        </section>
        <section className="py-5">
          <h3 className={heading}>Compartilhar a ficha</h3>
          <Row items={SHARE} arrows />
          <p className={note}>No iPhone: copie o link e use Menu › Exportar ou importar link no app. Importar substitui a ficha atual.</p>
        </section>
      </div>
    </Modal>
  )
}
