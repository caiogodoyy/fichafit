import { Check, Lock, Menu } from 'lucide-react'
import logo from '../assets/logo-mark.png'

interface Props {
  locked: boolean
  onToggleLock: () => void
  onMenu: () => void
}

export default function Header({ locked, onToggleLock, onMenu }: Props) {
  return (
    <header className="sticky top-0 z-30 h-[68px] border-b border-slate-200 bg-slate-50/95 backdrop-blur">
      <div className="flex h-full items-center gap-2 px-4">
        <img src={logo} alt="" className="h-9 w-9 shrink-0 rounded-xl" />
        <h1 className="min-w-0 flex-1 font-brand text-[22px] font-extrabold leading-7 tracking-tight">
          <span className="text-navy-900">Ficha</span>
          <span className="text-emerald-brand-dark">Fit</span>
        </h1>
        <button
          type="button"
          onClick={onToggleLock}
          aria-pressed={!locked}
          aria-label={locked ? 'Destravar edição' : 'Salvar alterações'}
          className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold shadow-sm transition active:scale-95 ${
            locked ? 'border border-slate-300 bg-white text-navy-900' : 'bg-emerald-brand-dark text-white'
          }`}
        >
          {locked ? <Lock size={16} /> : <Check size={18} />}
          {locked ? 'Modo Treino' : 'Salvar'}
        </button>
        <button
          type="button"
          onClick={onMenu}
          aria-label="Menu"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 active:scale-95"
        >
          <Menu size={22} />
        </button>
      </div>
    </header>
  )
}
