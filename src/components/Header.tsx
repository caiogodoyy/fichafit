import { Lock, Save, Menu } from 'lucide-react'
import logo from '../assets/logo-mark.png'

interface Props {
  locked: boolean
  onToggleLock: () => void
  onMenu: () => void
}

export default function Header({ locked, onToggleLock, onMenu }: Props) {
  return (
    <header className="sticky top-0 z-30 h-[68px] border-b border-slate-200 bg-white">
      <div className="flex h-full items-center gap-2.5 px-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
          <img src={logo} alt="Logo FichaFit" className="h-auto w-8" />
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="font-brand text-xl font-extrabold tracking-tight">
            <span className="text-navy-900">Ficha</span>
            <span className="text-emerald-brand">Fit</span>
          </h1>
          <p className="whitespace-nowrap text-[9px] font-semibold tracking-wider text-slate-500">FICHA SEMANAL</p>
        </div>
        <button
          type="button"
          onClick={onToggleLock}
          aria-pressed={!locked}
          aria-label={locked ? 'Destravar edição' : 'Salvar alterações'}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold shadow-sm active:scale-95 transition ${
            locked ? 'bg-navy-900 text-white' : 'bg-emerald-brand-dark text-white ring-2 ring-emerald-300'
          }`}
        >
          {locked ? <Lock size={16} /> : <Save size={16} />}
          {locked ? 'Modo Treino' : 'Salvar'}
        </button>
        <button
          type="button"
          onClick={onMenu}
          aria-label="Menu"
          className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-navy-900 active:scale-95"
        >
          <Menu size={20} />
        </button>
      </div>
    </header>
  )
}
