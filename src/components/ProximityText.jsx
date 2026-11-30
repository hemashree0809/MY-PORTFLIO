import React, { useRef, useEffect, useState } from 'react'
import '../styles/ProximityText.css'

/**
 * ProximityText
 * Replicates the proximity text effect from Effects set 5.html.
 * Individual letters dynamically expand (scale) and change font weight
 * based on the pointer distance to each character center.
 */
export default function ProximityText({
  text,
  containerRef,
  radius = 200,
  minWeight = 400,
  maxWeight = 900,
  maxScale = 0.22,
  maxTranslateY = -8,
  className = '',
  flickerMap = null
}) {
  const spansRef = useRef([])
  const [reduceMotion, setReduceMotion] = useState(false)

  // Check prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const handler = (e) => setReduceMotion(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    if (reduceMotion) return

    // Touchscreen device check: fallback to static rendering without pointer listeners
    const isTouch = window.matchMedia('(hover: none)').matches
    if (isTouch) return

    const container = containerRef?.current || document.getElementById('home') || document.body
    if (!container) return

    const handlePointerMove = (e) => {
      const clientX = e.clientX
      const clientY = e.clientY

      spansRef.current.forEach((span) => {
        if (!span) return
        const rect = span.getBoundingClientRect()
        // Center coordinates of the character
        const charCenterX = rect.left + rect.width / 2
        const charCenterY = rect.top + rect.height / 2

        const dx = clientX - charCenterX
        const dy = clientY - charCenterY
        const dist = Math.sqrt(dx * dx + dy * dy)

        // Proximity factor: 1 at center, 0 at radius distance
        const f = Math.max(0, Math.min(1, 1 - dist / radius))

        if (f > 0) {
          const currentWeight = Math.round(minWeight + f * (maxWeight - minWeight))
          const currentScale = (1 + f * maxScale).toFixed(3)
          const currentY = (-f * Math.abs(maxTranslateY)).toFixed(2)

          span.style.fontWeight = `${currentWeight}`
          span.style.transform = `translateY(${currentY}px) scale(${currentScale})`
        } else {
          span.style.fontWeight = ''
          span.style.transform = ''
        }
      })
    }

    const handlePointerLeave = () => {
      spansRef.current.forEach((span) => {
        if (!span) return
        span.style.fontWeight = ''
        span.style.transform = ''
      })
    }

    container.addEventListener('pointermove', handlePointerMove, { passive: true })
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true })

    return () => {
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [containerRef, radius, minWeight, maxWeight, maxScale, maxTranslateY, reduceMotion])

  // Split into words so words wrap naturally across lines without mid-word breakage
  const words = (text || '').split(' ')
  let charCounter = 0

  return (
    <span className={`proximity-text-container ${className}`} aria-label={text}>
      {words.map((word, wIdx) => {
        const letters = word.split('')
        return (
          <span key={wIdx} className="prox-word-wrapper">
            {letters.map((char) => {
              const spanIndex = charCounter++
              const flickerClass = flickerMap && flickerMap[spanIndex] ? flickerMap[spanIndex] : ''
              return (
                <span
                  key={spanIndex}
                  ref={(el) => (spansRef.current[spanIndex] = el)}
                  className={`prox-char ${flickerClass}`}
                  aria-hidden="true"
                >
                  {char}
                </span>
              )
            })}
            {wIdx < words.length - 1 && (
              <span className="prox-space" aria-hidden="true">
                &nbsp;
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}
