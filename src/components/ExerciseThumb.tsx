import { useState } from 'react'
import { Dumbbell } from 'lucide-react'

export const imgUrl = (path: string) => (path ? import.meta.env.BASE_URL + path.replace(/^\//, '') : '')

interface Props {
  path: string
  alt: string
  size?: number
  onClick?: () => void
}

export default function ExerciseThumb({ path, alt, size = 52, onClick }: Props) {
  const [failed, setFailed] = useState(!path)
  const box = { width: size, height: size }
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={onClick ? `Ampliar imagem: ${alt}` : undefined}
      style={box}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-navy-100 bg-navy-50"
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
    </Tag>
  )
}
