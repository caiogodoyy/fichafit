import { Lock, Save, Menu } from 'lucide-react'
import logo from '../assets/logo-mark.png'

interface Props {
  locked: boolean
  onToggleLock: () => void
  onMenu: () => void
}

export default function Header({ locked, onToggleLock, onMenu }: Props) {
  return (
    <header className="bg-white border-b border-navy-100 sticky top-0 z-30">
      <div className="flex items-center gap-3 px-3 py-2">
        <img src={logo} alt="Logo FichaFit" className="h-12 w-auto" />
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-navy-900">Ficha</span>
            <span className="text-emerald-brand">Fit</span>
          </h1>
          <p className="whitespace-nowrap text-[9px] font-semibold tracking-[0.1em] text-navy-800/70">FICHA DE TREINO SEMANAL</p>
        </div>
        <button
          type="button"
          onClick={onToggleLock}
          aria-pressed={!locked}
          aria-label={locked ? 'Destravar edição' : 'Salvar alterações'}
          className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold shadow-sm active:scale-95 transition ${
            locked ? 'bg-navy-900 text-white' : 'bg-emerald-brand text-white ring-2 ring-emerald-300'
          }`}
        >
          {locked ? <Lock size={18} /> : <Save size={18} />}
          {locked ? 'Travado' : 'Salvar'}
        </button>
        <button
          type="button"
          onClick={onMenu}
          aria-label="Menu"
          className="rounded-full p-2 text-navy-900 hover:bg-navy-50 active:scale-95"
        >
          <Menu size={24} />
        </button>
      </div>
    </header>
  )
}
