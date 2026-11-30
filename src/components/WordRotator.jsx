import React, { useState, useEffect, useRef } from 'react'
import '../styles/WordRotator.css'

/**
 * WordRotator
 * Replicates the animated word rotator effect from Effects set 5.html.
 * Smoothly rolls through the required skills one at a time with fixed height,
 * ensuring surrounding elements never jump or shift.
 */
export default function WordRotator({
  prefix = 'Exploring',
  words = [
    'Web Development',
    'Python',
    'Java',
    'Machine Learning',
    'Full-Stack Development',
  ],
  interval = 2400,
}) {
  const [index, setIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(true)
  const timerRef = useRef(null)

  // Duplicate the first word at the end for an invisible seamless loop
  const displayWords = [...words, words[0]]
  const totalCount = words.length

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    timerRef.current = setInterval(() => {
      setIndex((prev) => {
        const next = prev + 1
        setIsTransitioning(true)
        return next
      })
    }, interval)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [interval, words.length])

  // When index reaches the duplicate first word, seamlessly snap back to index 0
  useEffect(() => {
    if (index === totalCount) {
      const snapTimeout = setTimeout(() => {
        setIsTransitioning(false)
        setIndex(0)
      }, 620) // After the 600ms transition finishes
      return () => clearTimeout(snapTimeout)
    }
  }, [index, totalCount])

  const lineHeight = 1.25 // em

  return (
    <div className="word-rotator-wrapper" aria-label={`${prefix} ${words[index % words.length]}`}>
      <span className="rotator-prefix">{prefix}</span>
      <span className="rotator-window" style={{ height: `${lineHeight}em` }}>
        <div
          className="rotator-track"
          style={{
            transform: `translateY(-${index * lineHeight}em)`,
            transition: isTransitioning
              ? 'transform 0.6s cubic-bezier(0.7, 0, 0.2, 1)'
              : 'none',
          }}
        >
          {displayWords.map((term, i) => (
            <span
              key={i}
              className="rotator-item"
              style={{
                height: `${lineHeight}em`,
                lineHeight: `${lineHeight}`,
              }}
            >
              {term}
            </span>
          ))}
        </div>
      </span>
    </div>
  )
}
