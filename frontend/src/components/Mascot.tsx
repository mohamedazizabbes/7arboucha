import { useEffect, useId, useRef, useState } from 'react'

/**
 * The app's mascot and logo mark: a two-tone capsule (a pill) with a face.
 * Animated: it floats, blinks, and its pupils follow the pointer.
 * With prefers-reduced-motion it stays still and looks ahead.
 */
export function Mascot({ size = 112, animated = true }: { size?: number; animated?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const clip = useId()
  const [look, setLook] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!animated || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onMove = (e: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect()
      if (!box) return
      const dx = e.clientX - (box.left + box.width / 2)
      const dy = e.clientY - (box.top + box.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, d / 200) * 3 // pupils move up to 3 units inside the eye
      setLook({ x: (dx / d) * reach, y: (dy / d) * reach })
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [animated])

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Care Circle mascot"
      className={animated ? 'mascot-float' : undefined}
    >
      <defs>
        <clipPath id={clip}>
          <rect x="14" y="36" width="92" height="48" rx="24" />
        </clipPath>
      </defs>
      <g transform="rotate(-24 60 60)">
        <g clipPath={`url(#${clip})`}>
          <rect x="14" y="36" width="46" height="48" fill="var(--color-forest)" />
          <rect x="60" y="36" width="46" height="48" fill="var(--color-mint-strong)" />
        </g>
        <g className={animated ? 'mascot-blink' : undefined}>
          {[46, 74].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="58" rx="7" ry="9" fill="white" />
              <circle
                cx={cx + look.x}
                cy={58 + look.y}
                r="3.6"
                fill="var(--color-ink)"
                style={{ transition: 'cx 120ms ease-out, cy 120ms ease-out' }}
              />
            </g>
          ))}
        </g>
        {/* white halo under the smile keeps it visible on both halves */}
        <path d="M54 72 q6 5 12 0" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" />
        <path d="M54 72 q6 5 12 0" fill="none" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}
