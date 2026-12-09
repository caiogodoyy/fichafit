import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  title?: string
  onClose: () => void
  children: ReactNode
  /** sheet = ancorado embaixo (mobile); center = centralizado */
  variant?: 'sheet' | 'center'
}

export default function Modal({ title, onClose, children, variant = 'sheet' }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className={`fixed inset-0 z-[60] flex bg-black/55 p-3 ${variant === 'sheet' ? 'items-end' : 'items-center'} justify-center`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="safe-bottom flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {title && (
          <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
            <h2 className="text-base font-extrabold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-1 hover:bg-navy-50"><X size={20} /></button>
          </div>
        )}
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
