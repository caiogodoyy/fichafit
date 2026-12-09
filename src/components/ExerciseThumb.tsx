import { useState } from 'react'
import { Dumbbell, Search } from 'lucide-react'

export const imgUrl = (path: string) => (path ? import.meta.env.BASE_URL + path.replace(/^\//, '') : '')

interface Props {
  path: string
  alt: string
  size?: number
  onClick?: () => void
}

export default function ExerciseThumb({ path, alt, size = 44, onClick }: Props) {
  const [failed, setFailed] = useState(!path)
  const box = { width: size, height: size }
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={onClick ? `Ampliar imagem: ${alt}` : undefined}
      style={box}
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
    >
      {failed ? (
        <Dumbbell size={size * 0.45} className="text-navy-900/30" aria-hidden />
      ) : (
        <img
          src={imgUrl(path)}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={box}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
      {onClick && (
        <span aria-hidden className="absolute bottom-0 right-0 rounded-tl-md bg-white/90 p-0.5 text-slate-500">
          <Search size={9} />
        </span>
      )}
    </Tag>
  )
}
