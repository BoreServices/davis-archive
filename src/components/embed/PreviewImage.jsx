import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'

export default function PreviewImage({ src, alt = '', className = '', compact = false }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  if (!src) return null
  if (failed) {
    return (
      <span className={`preview-image-fallback ${compact ? 'is-compact' : ''}`} title="Image failed to load">
        <ImageOff size={compact ? 12 : 16} aria-hidden="true" />
        {!compact && <span>Image unavailable</span>}
      </span>
    )
  }

  return (
    <img
      className={`preview-image ${className}`.trim()}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
