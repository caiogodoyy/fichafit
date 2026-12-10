import { useEffect, useState } from 'react'
import { LOAD_OPTIONS } from '../data/options'

/** Dropdown de carga; só confirma ao sair do campo. Valor atual fora da lista entra na posição dele. */
export default function LoadPick({ value, onCommit }: { value: number | null; onCommit: (v: number | null) => void }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const list = draft == null || LOAD_OPTIONS.includes(draft) ? LOAD_OPTIONS : [...LOAD_OPTIONS, draft].sort((a, b) => a - b)
  return (
    <select aria-label="Carga em kg" value={draft ?? ''}
      onChange={(e) => setDraft(e.target.value === '' ? null : Number(e.target.value))}
      onBlur={() => onCommit(draft)}
      className="w-full appearance-none rounded border border-navy-100 bg-white py-1 text-center text-[11px] font-extrabold outline-none focus:border-emerald-brand">
      <option value="">—</option>
      {list.map((n) => <option key={n} value={n}>{String(n).replace('.', ',')} kg</option>)}
    </select>
  )
}
