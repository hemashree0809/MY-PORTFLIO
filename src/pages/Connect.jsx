import React, { useState, useEffect, useMemo, useRef } from 'react'
import Section from '../components/Section'
import LookingCharacter from '../components/character-look/CharacterLook.jsx'
import { P, RESUME_URL } from '../data/portfolioData'
import { parseCredentialItem } from '../utils/credentialMeta'
import '../styles/Connect.css'

const MemoLookingCharacter = React.memo(LookingCharacter)

function getCharacterAssetsUrl() {
  if (typeof window === 'undefined') {
    return `${import.meta.env.BASE_URL}character-look/assets/2x/`
  }
  const isSmallScreen = window.innerWidth < 700
  const isLimitedHardware = Boolean(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  const resolution = isSmallScreen || isLimitedHardware ? '1x' : '2x'
  const base = (import.meta.env.BASE_URL || './').replace(/\/+$/, '')
  return `${base}/character-look/assets/${resolution}/`
}

export default function Connect({ items = [] }) {
  const sectionWrapRef = useRef(null)
  const [assetsUrl, setAssetsUrl] = useState(getCharacterAssetsUrl)
  const [signalPhase, setSignalPhase] = useState('idle')
  const [cardsLocked, setCardsLocked] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      const updated = getCharacterAssetsUrl()
      setAssetsUrl((curr) => (curr !== updated ? updated : curr))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Resolve dynamic Connect overrides from Supabase if configured via Admin
  const connectConfig = useMemo(() => {
    const parsed = (items || []).map(parseCredentialItem).filter(Boolean)
    const override = parsed.find((r) => r.recordType === 'connect_profile')

    const defaultLinkedin = P.links?.find(([k]) => k === 'LinkedIn')?.[1] || 'https://linkedin.com/in/hema-kothand'
    const defaultGithub = P.links?.find(([k]) => k === 'GitHub')?.[1] || 'https://github.com/hemashree0809'

    return {
      linkedinUrl: override?.linkedinUrl || defaultLinkedin,
      githubUrl: override?.githubUrl || defaultGithub,
      email: override?.emailAddress || P.email || 'hemakothand07@gmail.com',
      resumeUrl: override?.resumeUrl || RESUME_URL,
      location: override?.locationText || 'Chennai, India',
      timeZone: 'IST (UTC+5:30)',
      availability: override?.availabilityText || 'Open to Internship & Engineering Opportunities'
    }
  }, [items])

  // Trigger card entrance once when #connect enters view, then lock cards in place
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setCardsLocked(true)
      setSignalPhase('established')
      return
    }

    const el = sectionWrapRef.current
    if (!el) return
    const target = el.closest('section') || el

    let t1 = null

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setCardsLocked(true)
          setSignalPhase('searching')
          t1 = setTimeout(() => setSignalPhase('established'), 800)
          io.disconnect()
        }
      },
      { threshold: 0.08 }
    )

    io.observe(target)

    return () => {
      io.disconnect()
      if (t1) clearTimeout(t1)
    }
  }, [])

  const handleCopyEmail = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(connectConfig.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const formatHandle = (url) =>
    (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '')

  const statusText =
    signalPhase === 'searching'
      ? 'SEARCHING FOR SIGNAL...'
      : signalPhase === 'detected'
        ? 'SIGNAL DETECTED'
        : signalPhase === 'established'
          ? 'CONNECTION ESTABLISHED'
          : 'SIGNAL DETECTED'

  const channels = [
    {
      ch: 'CH-01',
      category: 'Professional Network',
      title: 'LinkedIn',
      handle: formatHandle(connectConfig.linkedinUrl),
      action: 'Connect on LinkedIn',
      url: connectConfig.linkedinUrl,
      external: true,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      )
    },
    {
      ch: 'CH-02',
      category: 'Code Archive',
      title: 'GitHub',
      handle: formatHandle(connectConfig.githubUrl),
      action: 'Explore Repositories',
      url: connectConfig.githubUrl,
      external: true,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      )
    },
    {
      ch: 'CH-03',
      category: 'Direct Communication',
      title: 'Email',
      handle: connectConfig.email,
      action: 'Send an Email',
      url: `mailto:${connectConfig.email}`,
      external: false,
      isEmail: true,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      )
    },
    {
      ch: 'CH-04',
      category: 'Professional Profile',
      title: 'Resume',
      handle: 'Hema_Shree_K_Resume_Updated.pdf',
      action: 'Download Resume',
      url: connectConfig.resumeUrl,
      download: 'Hema_Shree_K_Resume_Updated.pdf',
      external: false,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      )
    }
  ]

  return (
    <Section id="connect" img="connect.jpg">
      <div className="control-room-layout-container" ref={sectionWrapRef}>
        <div className={`control-room-deck phase-${signalPhase} ${cardsLocked ? 'cards-locked' : ''}`}>
          {/* Retro Analog Static & Radar Scan Overlay (non-blocking) */}
          <div className="radio-static-overlay" aria-hidden="true" />

          {/* Header */}
          <div className="control-room-header">
            <div className="hero-series-badge">
              <span className="series-pill">
                <span className="series-pill-dot" />
                HAWKINS LAB · COMMUNICATIONS
              </span>
            </div>

            <div className="hero-title-group">
              <h2 className="section-name-heading">FIND ME HERE</h2>
            </div>

            <p className="control-room-sub-text">
              Every signal leads somewhere. Here&apos;s where you can find mine.
            </p>
          </div>

          {/* Retro Radio Signal-Detection Console */}
          <div className="radio-signal-console" aria-live="polite">
            <div className="signal-status-left">
              <span className={`console-led ${signalPhase === 'searching' ? 'is-searching' : 'is-locked'}`} />
              <span className="signal-status-label">{statusText}</span>
            </div>

            {/* Animated Radio Waveform & Subtle Radar Sweep */}
            <div className="radio-waveform-visualizer" aria-hidden="true">
              <span className="radar-sweep-beam" />
              <span className="wf-bar b1" />
              <span className="wf-bar b2" />
              <span className="wf-bar b3" />
              <span className="wf-bar b4" />
              <span className="wf-bar b5" />
              <span className="wf-bar b6" />
              <span className="wf-bar b7" />
              <span className="wf-bar b8" />
              <span className="wf-bar b9" />
            </div>
          </div>

          {/* Four Communication Channel Cards (Always accessible, non-blocking) */}
          <div className="control-transceiver-grid">
            {channels.map((ch, idx) => (
              <div
                key={ch.ch}
                className="channel-card control-module-card"
                style={{ '--ch-idx': idx }}
              >
                <div className="module-topbar">
                  <span className="module-ch-tag">
                    <span className="module-dot" />
                    {ch.ch}
                  </span>
                  <div className="module-mini-wave" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>

                <div className="module-body-row">
                  <div className="channel-icon-circle">{ch.icon}</div>

                  <div className="channel-content">
                    <span className="channel-badge">{ch.category}</span>
                    <h3 className="channel-title">{ch.title}</h3>
                    <p className="channel-handle">{ch.handle}</p>

                    <div className="channel-actions-row">
                      <a
                        href={ch.url}
                        target={ch.external ? '_blank' : undefined}
                        rel={ch.external ? 'noreferrer' : undefined}
                        download={ch.download || undefined}
                        className="channel-action-link"
                      >
                        <span>{ch.action}</span>
                        <span className="channel-arrow">→</span>
                      </a>

                      {ch.isEmail && (
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="copy-email-btn"
                          aria-label="Copy email address"
                        >
                          {copied ? 'Copied ✓' : 'Copy'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Availability Information */}
          <div className="connect-availability-bar">
            <span className="availability-item">
              <strong className="avail-label">Location:</strong> {connectConfig.location}
            </span>
            <span className="availability-sep" aria-hidden="true">·</span>
            <span className="availability-item">
              <strong className="avail-label">Time Zone:</strong> {connectConfig.timeZone}
            </span>
            <span className="availability-sep" aria-hidden="true">·</span>
            <span className="availability-item">
              <strong className="avail-label">Availability:</strong> {connectConfig.availability}
            </span>
          </div>
        </div>

        {/* Right Side: Interactive Character Look */}
        <div className="connect-character-slot">
          <MemoLookingCharacter
            assetsUrl={assetsUrl}
            background="transparent"
            className="character-look-stage"
          />
        </div>
      </div>
    </Section>
  )
}
