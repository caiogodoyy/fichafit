import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  title?: string
  onClose: () => void
  children: ReactNode
  /** Mantido por compatibilidade: todos os popups surgem centralizados */
  variant?: 'sheet' | 'center'
}

export default function Modal({ title, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl"
      >
        {title && (
          <div className="flex items-center justify-between px-4 pb-2 pt-3">
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Fechar" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-navy-900 active:scale-90"><X size={20} /></button>
          </div>
        )}
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
