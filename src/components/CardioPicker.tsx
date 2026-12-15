import { useMemo, useState } from 'react'
import { Footprints, Plus, Search } from 'lucide-react'
import Modal from './Modal'
import { CARDIO_TYPES } from '../data/cardio'

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

interface Props {
  current: string
  onPick: (type: string) => void
  onClose: () => void
}

export default function CardioPicker({ current, onPick, onClose }: Props) {
  const [q, setQ] = useState('')
  const list = useMemo(() => CARDIO_TYPES.filter((t) => !q || norm(t).includes(norm(q))), [q])
  return (
    <Modal title="Escolher cardio" onClose={onClose}>
      <div className="sticky top-0 z-10 bg-white px-4 pb-2 pt-1">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Buscar tipo de cardio…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-emerald-brand" />
        </div>
      </div>
      <ul className="flex flex-col gap-2 px-4 pb-4 pt-1">
        {list.map((t) => (
          <li key={t}>
            <button type="button" onClick={() => (t === current ? onClose() : onPick(t))}
              className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left active:bg-slate-100">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-soft text-emerald-900"><Footprints size={18} /></span>
              <span className="flex-1 text-sm font-semibold">{t}</span>
              {t === current
                ? <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-[11px] font-semibold text-emerald-900">Atual</span>
                : <Plus size={18} className="text-emerald-brand-dark" />}
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="p-6 text-center text-sm text-slate-500">Nenhum tipo encontrado.</li>}
      </ul>
    </Modal>
  )
}
