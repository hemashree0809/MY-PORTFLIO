import React, { useRef } from 'react'
import Section from '../components/Section'
import ProximityText from '../components/ProximityText'
import WordRotator from '../components/WordRotator'
import { P } from '../data/portfolioData'
import '../styles/Home.css'

export default function Home({ onSpotMove }) {
  const heroRef = useRef(null)
  const resumeLink = (P.links && P.links[0] && P.links[0][1] !== '#')
    ? P.links[0][1]
    : `${import.meta.env.BASE_URL}Hema_Shree_K_Resume_Updated.pdf`

  const rotatingSkills = [
    'Web Development',
    'Python',
    'Java',
    'Machine Learning',
    'Full-Stack Development',
  ]

  // Selective letters that flicker between white and Stranger Things red
  const nameFlickerMap = {
    1: 'flicker-red-a', // 'e' in Hema
    6: 'flicker-red-b', // 'r' in Shree
    8: 'flicker-red-c', // 'e' in Shree
    9: 'flicker-red-d', // 'K'
  }

  return (
    <div
      ref={heroRef}
      onMouseMove={onSpotMove}
      className="hero-wrap"
    >
      <Section id="home" img="home-bg.png">
        <span className="bolt" aria-hidden="true" />

        <div className="hero-layout">
          {/* Subtle Ambient Dimensional Lighting in Mid-Ground */}
          <div className="hero-center-aura" aria-hidden="true" />

          <div className="hero-content txt rv">
            {/* 1. Small Eyebrow Text */}
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" />
              <span className="eyebrow-text">ORIGINAL PORTFOLIO · SEASON 2026</span>
            </div>

            {/* 2. Introduction */}
            <p className="hero-intro-tag">HI, I'M</p>

            {/* 3. Main Heading: Clean white base with selective letter red/white flicker */}
            <h1 className="hero-name-heading" aria-label="Hema Shree K">
              <ProximityText
                text="Hema Shree K"
                containerRef={heroRef}
                radius={240}
                minWeight={400}
                maxWeight={900}
                maxScale={0.2}
                maxTranslateY={-10}
                flickerMap={nameFlickerMap}
              />
            </h1>

            {/* 4. Secondary Heading with Proximity Text Effect */}
            <div className="hero-subtitle-bar">
              <span className="series-line" aria-hidden="true" />
              <h2 className="series-text" aria-label="THE DEVELOPER">
                <ProximityText
                  text="THE DEVELOPER"
                  containerRef={heroRef}
                  radius={200}
                  minWeight={600}
                  maxWeight={900}
                  maxScale={0.16}
                  maxTranslateY={-6}
                />
              </h2>
              <span className="series-line right" aria-hidden="true" />
            </div>

            {/* 5. Animated Skill Rotator */}
            <WordRotator
              prefix="Exploring"
              words={rotatingSkills}
              interval={2400}
            />

            {/* 6. Short Concise Description */}
            <p className="hero-synopsis">
              AI &amp; ML undergraduate building intelligent applications and exploring full-stack development.
            </p>

            {/* 7. Action CTA Buttons */}
            <div className="cta-buttons-row">
              <a className="btn-hero-primary" href="#projects">
                <span className="btn-icon-circle">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span>EXPLORE MY WORLD</span>
              </a>

              <a
                className="btn-hero-secondary"
                href={resumeLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                <span>VIEW RESUME</span>
              </a>
            </div>

            {/* 8. Subtle Hawkins Lab Telemetry HUD */}
            <div className="hero-telemetry-hud subtle-hud">
              <span className="hud-indicator">[ ⚡ HAWKINS LAB : ACTIVE ]</span>
              <span className="hud-sep">|</span>
              <span className="hud-status">STATUS : <strong className="hud-accent">ONLINE</strong></span>
              <span className="hud-sep">|</span>
              <a href="#story" className="hud-link">[ SCROLL DOWN ↓ ]</a>
            </div>
          </div>

          {/* Right Column: 3D Character Avatar */}
          <div className="home-avatar-container rv">
            <div className="home-avatar-frame">
              {/* Tactical HUD Corner Brackets */}
              <div className="hud-bracket top-left" aria-hidden="true" />
              <div className="hud-bracket top-right" aria-hidden="true" />
              <div className="hud-bracket bottom-left" aria-hidden="true" />
              <div className="hud-bracket bottom-right" aria-hidden="true" />

              {/* Holographic Vertical Scanline */}
              <div className="hud-scanline" aria-hidden="true" />

              {/* Dimensional Glow Behind Character */}
              <div className="home-avatar-glow" aria-hidden="true" />

              <img
                src={`${import.meta.env.BASE_URL}home-avatar.png`}
                alt="Hema Shree - 3D Avatar"
                className="home-avatar-img"
              />
            </div>
          </div>
        </div>
      </Section>
    </div>
  )
}
