import React, { useState, useEffect, useRef } from 'react'
import Section from '../components/Section'
import RiftAtmosphere from '../components/RiftAtmosphere'
import '../styles/Contact.css'

const TITLE_LINES = ['THE NEXT', 'SEASON']

export default function Contact() {
  const stageRef = useRef(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false })
  const easterTimerRef = useRef(null)
  const easterHideRef = useRef(null)

  const [stage, setStage] = useState(0)
  const [signalPulse, setSignalPulse] = useState(false)
  const [easterEggVisible, setEasterEggVisible] = useState(false)

  // 5-scene cinematic finale sequence: plays one-by-one whenever #contact enters view
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setStage(5)
      return
    }

    const el = stageRef.current
    if (!el) return

    let timers = []
    const clearTimers = () => {
      timers.forEach(clearTimeout)
      timers = []
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          clearTimers()
          setStage(1) // Scene 01 — END OF SEASON · 2026
          timers.push(setTimeout(() => setStage(2), 320))  // Scene 02 — Dimensional crack & disturbance
          timers.push(setTimeout(() => setStage(3), 620))  // Scene 03 — SOMETHING IS COMING + THE NEXT SEASON
          timers.push(setTimeout(() => setStage(4), 1080)) // Scene 04 — RELEASE DATE: UNKNOWN + tagline
          timers.push(setTimeout(() => setStage(5), 1450)) // Scene 05 — CTA + To be continued... + Signature
        } else {
          clearTimers()
          setStage(0)
        }
      },
      { threshold: 0.2 }
    )

    io.observe(el)

    return () => {
      io.disconnect()
      clearTimers()
    }
  }, [])

  // Cleanup Easter egg timers on unmount
  useEffect(() => {
    return () => {
      if (easterTimerRef.current) clearTimeout(easterTimerRef.current)
      if (easterHideRef.current) clearTimeout(easterHideRef.current)
    }
  }, [])

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / Math.max(1, rect.width)
    const y = (e.clientY - rect.top) / Math.max(1, rect.height)
    pointerRef.current = { x, y, active: true }

    // Subtle hidden Easter egg when hovering near the dimensional rift boundary
    const nearRift = Math.hypot(x - 0.5, y - 0.45) < 0.22
    if (nearRift && !easterEggVisible && !easterTimerRef.current) {
      easterTimerRef.current = setTimeout(() => {
        setEasterEggVisible(true)
        easterHideRef.current = setTimeout(() => {
          setEasterEggVisible(false)
        }, 2800)
      }, 950)
    } else if (!nearRift && easterTimerRef.current) {
      clearTimeout(easterTimerRef.current)
      easterTimerRef.current = null
    }
  }

  const handlePointerLeave = () => {
    pointerRef.current.active = false
    if (easterTimerRef.current) {
      clearTimeout(easterTimerRef.current)
      easterTimerRef.current = null
    }
  }

  const handleRiftTap = (e) => {
    if (e.target.closest('a, button')) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / Math.max(1, rect.width)
    const y = (e.clientY - rect.top) / Math.max(1, rect.height)
    pointerRef.current = { x, y, active: true }
    setTimeout(() => {
      pointerRef.current.active = false
    }, 900)
  }

  const navigateToSection = (e, id, withPulse = false) => {
    e.preventDefault()
    if (withPulse) {
      setSignalPulse(true)
      setTimeout(() => setSignalPulse(false), 550)
    }
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, '', `#${id}`)
    }
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  let charCounter = 0

  return (
    <Section id="contact">
      <div
        className={`finale-stage stage-${stage}`}
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleRiftTap}
      >
        {/* Procedural WebGL Dimensional Rift, Fog, Cracks & Adaptive Spores */}
        <RiftAtmosphere stage={stage} pointerRef={pointerRef} />

        {/* Scene 01 Opening Text (Fades into darkness as the rift opens) */}
        <p className="finale-opening-text" aria-hidden={stage >= 3}>
          END OF SEASON · 2026
        </p>

        {/* Main Centered Layered Composition */}
        <div className="finale-center-composition">
          <div className="finale-teaser-group">
            <span className="finale-coming-teaser">SOMETHING IS COMING</span>

            <h2 className="finale-main-title" aria-label="THE NEXT SEASON">
              {TITLE_LINES.map((line, lineIdx) => (
                <span key={line} className="finale-title-line">
                  {line.split('').map((ch, idx) => {
                    const delay = charCounter++ * 36
                    return (
                      <span
                        key={`${lineIdx}-${idx}`}
                        className={`finale-title-char ${ch === ' ' ? 'is-space' : ''}`}
                        style={{ '--char-delay': `${delay}ms` }}
                      >
                        {ch === ' ' ? '\u00A0' : ch}
                      </span>
                    )
                  })}
                </span>
              ))}
            </h2>
          </div>

          {/* Hidden Rift Boundary Easter Egg */}
          <p
            className={`finale-easter-egg ${easterEggVisible ? 'is-revealed' : ''}`}
            aria-hidden="true"
          >
            THE FUTURE IS UNWRITTEN.
          </p>

          {/* Scene 04 — Unknown Release & Tagline */}
          <div className="finale-unknown-group">
            <p className="finale-release-unknown">RELEASE DATE: UNKNOWN</p>
            <p className="finale-tagline">Some stories aren&apos;t meant to end.</p>
          </div>

          {/* Scene 05 — Transmission CTA & Closing Credits */}
          <div className="finale-transmission-group">
            <a
              href="#connect"
              onClick={(e) => navigateToSection(e, 'connect', true)}
              className={`finale-transmission-btn ${signalPulse ? 'is-pulsing' : ''}`}
            >
              <svg className="finale-signal-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
                <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
                <circle cx="12" cy="12" r="2" fill="currentColor" />
                <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
                <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
              </svg>
              <span className="finale-btn-text">GET IN TOUCH</span>
              <svg className="finale-arrow-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>

            <div className="finale-credits-block">
              <p className="finale-tbc">To be continued...</p>
              <p className="finale-signature">— Hema Shree K</p>
            </div>
          </div>
        </div>

        {/* Minimal Finale Footer */}
        <footer className="finale-footer">
          <span className="finale-copyright">© 2026 · Hema Shree K</span>
          <a
            href="#home"
            onClick={(e) => navigateToSection(e, 'home', false)}
            className="finale-replay-link"
          >
            REPLAY SEASON ↑
          </a>
        </footer>
      </div>
    </Section>
  )
}
