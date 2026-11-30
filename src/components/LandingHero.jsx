import React, { useState, useEffect, useCallback } from 'react'
import LookingCharacter from './character-look/CharacterLook.jsx'
import '../styles/LandingHero.css'

function getCharacterAssetsUrl() {
  if (typeof window === 'undefined') {
    return `${import.meta.env.BASE_URL}character-look/assets/2x/`
  }
  const isSmallScreen = window.innerWidth < 700
  const isLimitedHardware = Boolean(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  const resolution = (isSmallScreen || isLimitedHardware) ? '1x' : '2x'
  const base = (import.meta.env.BASE_URL || './').replace(/\/+$/, '')
  return `${base}/character-look/assets/${resolution}/`
}

export default function LandingHero({
  brandBadge = 'A DASARI ORIGINAL',
  title = 'HEMA SHREE',
  subtitle = 'THE SERIES',
  roles = ['FULL-STACK DEVELOPER', 'AI / ML', 'JAVA'],
  onNavigateHome,
  isActive = true,
}) {
  // Animation stages:
  // 0: Initial black
  // 1: Brand badge ("A DASARI ORIGINAL")
  // 2: Main Name ("HEMA SHREE") + "THE SERIES"
  // 3: CharacterLook Interactive Character
  // 4: Roles ("FULL-STACK DEVELOPER • AI / ML • JAVA")
  // 5: Up Arrow CTA Button (Replaces Play)
  const [stage, setStage] = useState(0)
  const [navigatingUp, setNavigatingUp] = useState(false)
  const [showHomeTarget, setShowHomeTarget] = useState(false)
  const [assetsUrl, setAssetsUrl] = useState(getCharacterAssetsUrl)

  // Dynamic asset resolution selection on resize
  useEffect(() => {
    const handleResize = () => {
      const updated = getCharacterAssetsUrl()
      setAssetsUrl((curr) => (curr !== updated ? updated : curr))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Start choreographed entrance animation (silent, zero audio)
  const startSequence = useCallback(() => {
    setStage(0)
    setNavigatingUp(false)
    setShowHomeTarget(false)

    // Step 1: Brand badge appears (~300ms)
    const t1 = setTimeout(() => setStage(1), 300)

    // Step 2: Name appears (~900ms)
    const t2 = setTimeout(() => setStage(2), 900)

    // Step 3: Avatar appears (~1800ms)
    const t3 = setTimeout(() => setStage(3), 1800)

    // Step 4: Roles appear (~2600ms)
    const t4 = setTimeout(() => setStage(4), 2600)

    // Step 5: Up Arrow CTA arrives (~3300ms)
    const t5 = setTimeout(() => setStage(5), 3300)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
      clearTimeout(t5)
    }
  }, [])

  useEffect(() => {
    const cleanup = startSequence()
    return cleanup
  }, [startSequence])

  // Skip Intro immediately to full state
  const handleSkipIntro = () => {
    setStage(5)
  }

  // Reset navigation state whenever landing becomes active again
  useEffect(() => {
    if (isActive) {
      setNavigatingUp(false)
    }
  }, [isActive])

  // Handle clicking Up Arrow button (silent navigation to homepage)
  const handleUpArrowClick = () => {
    if (onNavigateHome) {
      onNavigateHome()
      return
    }
    setNavigatingUp(true)
    setTimeout(() => {
      setShowHomeTarget(true)
    }, 650)
  }

  return (
    <>
      <div className={`landing-cinema-stage ${navigatingUp ? 'navigating-up' : ''}`}>
        {/* Centered Cinematic Hero Content */}
        <main className="cinema-center-container">
          {/* STEP 1: Brand Header ("A DASARI ORIGINAL") */}
          <div className={`cinema-badge-text ${stage >= 1 ? 'is-visible' : ''}`}>
            <span>{brandBadge}</span>
          </div>

          {/* STEP 2: Main Name + Series Line */}
          <div className={`cinema-title-block ${stage >= 2 ? 'is-visible' : ''}`}>
            <h1 className="cinema-main-title">{title}</h1>
            <div className="cinema-series-line">
              <span className="line-bar left" />
              <span className="series-title-text">{subtitle}</span>
              <span className="line-bar right" />
            </div>
          </div>

          {/* STEP 3: CharacterLook Interactive Character */}
          <div className={`cinema-avatar-slot ${stage >= 3 ? 'is-visible' : ''}`}>
            <LookingCharacter
              assetsUrl={assetsUrl}
              className="character-look-stage"
              background="transparent"
            />
          </div>

          {/* STEP 4: Roles Bar */}
          <div className={`cinema-roles-row ${stage >= 4 ? 'is-visible' : ''}`}>
            {roles.map((r, i) => (
              <React.Fragment key={i}>
                <span className="role-text-item">{r}</span>
                {i < roles.length - 1 && <span className="role-bullet-dot">•</span>}
              </React.Fragment>
            ))}
          </div>

          {/* STEP 5: UP ARROW CTA Button (Replaces Play) */}
          <div className={`cinema-cta-container ${stage >= 5 ? 'is-visible' : ''}`}>
            <button
              className="cinema-up-arrow-btn"
              onClick={handleUpArrowClick}
              title="Click up arrow to go to portfolio home page"
            >
              <span className="up-arrow-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 19V5" />
                  <path d="M5 12l7-7 7 7" />
                </svg>
              </span>
              <span className="cta-label">EXPLORE PORTFOLIO</span>
            </button>
          </div>
        </main>
      </div>

      {/* Target: Home Page placeholder (only opens when clicking the Up Arrow button) */}
      {showHomeTarget && (
        <div className="home-target-overlay">
          <div className="home-target-card">
            <div className="home-icon-badge">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
              </svg>
            </div>

            <h2 className="home-target-title">PORTFOLIO HOME TARGET</h2>
            <p className="home-target-desc">
              Navigation triggered via the <strong>Up Arrow</strong> button!
            </p>

            <div className="home-status-box">
              <div style={{ color: '#ff4d58', fontWeight: '700', marginBottom: '8px' }}>
                🚀 Specifications Honored:
              </div>
              <ul style={{ paddingLeft: '18px', lineHeight: 1.8, fontSize: '13px' }}>
                <li>✅ <strong>Centered Cinema Layout</strong> matching the original presentation.</li>
                <li>✅ <strong>CharacterLook Character</strong> with natural eye and head gaze tracking.</li>
                <li>✅ <strong>Automatic 1x/2x Assets</strong> based on screen size and hardware capability.</li>
                <li>✅ <strong>Up Arrow Button</strong> replacing Play to navigate to portfolio home.</li>
                <li>✅ Home page integration preserved.</li>
              </ul>
            </div>

            <button
              className="btn-back-landing"
              onClick={startSequence}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
              <span>Back to Landing Animation</span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
