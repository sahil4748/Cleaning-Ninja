import type { CSSProperties } from 'react'
import { BRAND_NAME, GleamioLogo } from './GleamioLogo'

/**
 * Gleamio Carpet Cleaning logo (inline SVG generated from brand/final).
 * - tone="light": for paper, ivory and other light surfaces (navy + text gold).
 * - tone="dark": for navy, photographic and overlay surfaces (ivory + royal gold).
 * - tone="auto": renders both; the caller's CSS shows one by ancestor state.
 * - compact: at 360px and below the mark replaces the horizontal lockup.
 * `height` is the height of the full lockup; "CARPET CLEANING" stays legible from ~48px.
 */
type Tone = 'light' | 'dark' | 'auto'

export function Logo({
  tone = 'light',
  height = 52,
  compact = true,
  className = '',
}: {
  tone?: Tone
  height?: number
  compact?: boolean
  className?: string
}) {
  const style = { '--gl-logo-h': `${height}px` } as CSSProperties
  const tones = tone === 'auto' ? (['light', 'dark'] as const) : ([tone] as const)
  return (
    <span
      role="img"
      aria-label={BRAND_NAME}
      className={`gl-brand${compact ? ' gl-brand--compact' : ''} ${className}`.trim()}
      style={style}
    >
      {tones.map((t) => (
        <span key={t} className={`gl-brand-tone gl-brand-tone--${t}`} aria-hidden="true">
          <GleamioLogo variant="horizontal" tone={t} decorative className="gl-brand-full" />
          {compact && <GleamioLogo variant="mark" tone={t} decorative className="gl-brand-mark" />}
        </span>
      ))}
    </span>
  )
}
