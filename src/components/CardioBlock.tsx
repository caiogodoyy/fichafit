import { ChevronDown, HeartPulse } from 'lucide-react'
import { CARDIO_TYPES } from '../data/cardio'
import { NumberInput } from './Field'
import type { Cardio } from '../lib/types'

interface Props {
  cardio: Cardio
  locked: boolean
  showError?: boolean
  onChange: (c: Cardio) => void
}

const fmtNum = (n: number) => n.toString().replace('.', ',')

export default function CardioBlock({ cardio, locked, showError, onChange }: Props) {
  const filled = cardio.type !== ''
  return (
    <section className="mx-3 mb-3 rounded-xl border border-navy-100 bg-navy-50 p-3">
      <h3 className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-navy-800/70">
        <HeartPulse size={13} aria-hidden /> Cardio
      </h3>
      {locked ? (
        filled ? (
          <p className="mt-1 text-sm font-bold">
            {cardio.type}
            {cardio.minutes != null && <span className="font-semibold text-navy-800/80"> · {fmtNum(cardio.minutes)} min</span>}
            {cardio.km != null && <span className="font-semibold text-navy-800/80"> · {fmtNum(cardio.km)} km</span>}
          </p>
        ) : (
          <p className="mt-1 text-sm opacity-40">Sem cardio.</p>
        )
      ) : (
        <div className="mt-2 space-y-2">
          <div className="relative">
            <select
              aria-label="Tipo de cardio"
              value={cardio.type}
              onChange={(e) => {
                const type = e.target.value
                onChange(type ? { ...cardio, type } : { type: '', minutes: null, km: null })
              }}
              className="w-full appearance-none rounded-lg border border-navy-100 bg-white py-2.5 pl-3 pr-9 text-sm font-bold text-navy-900 outline-none focus:border-emerald-brand focus:ring-1 focus:ring-emerald-brand"
            >
              <option value="">Sem cardio</option>
              {CARDIO_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-navy-800/60" aria-hidden />
          </div>
          {filled && showError && !cardio.minutes && !cardio.km && (
            <p role="alert" className="text-xs font-semibold text-red-600">Informe o tempo (min) ou a distância (km) para salvar.</p>
          )}
          {filled && (
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 text-xs font-bold">
                <NumberInput ariaLabel="Tempo em minutos" zeroEmpty value={cardio.minutes} step={5}
                  onCommit={(v) => onChange({ ...cardio, minutes: v })} className="w-full py-2 text-sm font-bold" />
                min
              </label>
              <label className="flex items-center gap-2 text-xs font-bold">
                <NumberInput ariaLabel="Distância em km" zeroEmpty value={cardio.km} step={0.5}
                  onCommit={(v) => onChange({ ...cardio, km: v })} className="w-full py-2 text-sm font-bold" />
                km
              </label>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
