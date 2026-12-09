import { useEffect, useState } from 'react'

interface TextProps {
  value: string
  onChange: (v: string) => void
  locked: boolean
  placeholder?: string
  className?: string
  maxLength?: number
}

/** Texto somente leitura quando travado; input quando destravado. */
export function TextField({ value, onChange, locked, placeholder, className = '', maxLength = 80 }: TextProps) {
  if (locked) return <span className={className}>{value || <span className="opacity-40">{placeholder ? '—' : ''}</span>}</span>
  return (
    <input
      value={value}
      maxLength={maxLength}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded border border-navy-100 bg-white px-1.5 py-1 text-inherit outline-none focus:border-emerald-brand focus:ring-1 focus:ring-emerald-brand ${className}`}
    />
  )
}

interface NumProps {
  value: number | null
  onCommit: (v: number | null) => void
  className?: string
  min?: number
  step?: number
  ariaLabel: string
  /** Trata 0 como vazio (limpa o campo ao sair) */
  zeroEmpty?: boolean
}

/** Input numérico com rascunho local; só confirma ao sair do campo / Enter. */
export function NumberInput({ value, onCommit, className = '', min = 0, step = 1, ariaLabel, zeroEmpty }: NumProps) {
  const [draft, setDraft] = useState(value == null ? '' : String(value))
  useEffect(() => setDraft(value == null ? '' : String(value)), [value])
  const commit = () => {
    const t = draft.replace(',', '.').trim()
    if (t === '') return onCommit(null)
    const n = parseFloat(t)
    if (zeroEmpty && (!Number.isFinite(n) || n <= 0)) {
      setDraft('')
      return onCommit(null)
    }
    onCommit(Number.isFinite(n) ? Math.max(min, n) : value)
  }
  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={ariaLabel}
      min={min}
      step={step}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget.blur())}
      className={`rounded border border-navy-100 bg-white text-center outline-none focus:border-emerald-brand focus:ring-1 focus:ring-emerald-brand ${className}`}
    />
  )
}
