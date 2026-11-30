import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Section from '../components/Section'
import { P } from '../data/portfolioData'
import '../styles/Records.css'

/**
 * Parses date formats into a numeric key (YYYYMM) for reverse chronological sorting.
 */
function parseDateKey(periodStr) {
  if (!periodStr) return 0
  const match = periodStr.match(/(\d{2})\/(\d{4})/)
  if (match) {
    return parseInt(match[2], 10) * 100 + parseInt(match[1], 10)
  }
  const yearMatch = periodStr.match(/(\d{4})/)
  if (yearMatch) {
    const yr = parseInt(yearMatch[1], 10)
    if (periodStr.includes('Present')) return yr * 100 + 9
    return yr * 100 + 6
  }
  return 0
}

export default function Records({ items = [] }) {
  const containerRef = useRef(null)
  const progressPathRef = useRef(null)
  const basePathRef = useRef(null)
  const tracerRef = useRef(null)
  const nodeRefs = useRef([])
  const rowRefs = useRef([])
  const cardRefs = useRef([])
  const pathLengthRef = useRef(0)
  const prevPathDRef = useRef('')

  const [pathD, setPathD] = useState('')
  const [activeNodes, setActiveNodes] = useState({ 0: true })
  const [cardStates, setCardStates] = useState({ 0: 'in-focus' })
  const [activeIdx, setActiveIdx] = useState(0)
  const [expandedMap, setExpandedMap] = useState({})

  // Merge and normalize data from Supabase items or portfolioData defaults
  const records = useMemo(() => {
    const dbEdu = (items || []).filter(i => i.kind === 'education')
    const dbExp = (items || []).filter(i => i.kind === 'experience')

    const rawEdu = dbEdu.length > 0 ? dbEdu : (P.education || [])
    const rawExp = dbExp.length > 0 ? dbExp : (P.experiences || [])

    const normalizedEdu = rawEdu.map((item, idx) => ({
      id: item.id || `edu-${idx}`,
      category: 'education',
      categoryLabel: 'ACADEMIC ARCHIVE',
      title: item.degree || item.title,
      organization: item.institution || item.subtitle,
      period: item.period || item.year || '2024–Present',
      dateSort: parseDateKey(item.period || item.year),
      score: item.score,
      status: item.status,
      details: item.details,
      coursework: item.coursework || (item.tech ? item.tech.split(',').map(s => s.trim()) : null),
      isCollege: (item.id === 'edu-be' || (item.title || item.degree || '').includes('B.E.'))
    }))

    const normalizedExp = rawExp.map((item, idx) => {
      let bullets = item.responsibilities || []
      if (!bullets.length && item.description) {
        bullets = item.description
          .split(/(?<=[.!?])\s+/)
          .filter(s => s.trim().length > 10)
          .slice(0, 3)
      }
      return {
        id: item.id || `exp-${idx}`,
        category: 'experience',
        categoryLabel: 'FIELD MISSION',
        title: item.role || item.title,
        organization: item.company || item.subtitle,
        period: item.period || item.year || '2025',
        dateSort: parseDateKey(item.period || item.year),
        status: item.status || 'INTERNSHIP',
        shortDesc: item.shortDesc || item.description,
        fullDesc: item.fullDesc || item.description,
        bullets,
        tags: item.tags || (item.tech ? item.tech.split(',').map(s => s.trim()) : [])
      }
    })

    // Reverse chronological order, with College Education (Rajalakshmi Institute of Technology) pinned first
    const sorted = [...normalizedEdu, ...normalizedExp].sort((a, b) => b.dateSort - a.dateSort)
    const collegeIdx = sorted.findIndex(
      (r) => r.isCollege || (r.organization && r.organization.toLowerCase().includes('rajalakshmi'))
    )
    if (collegeIdx > 0) {
      const [collegeItem] = sorted.splice(collegeIdx, 1)
      return [collegeItem, ...sorted]
    }
    return sorted
  }, [items])

  // Recalculates the smooth serpentine cubic Bézier curve through every timeline node
  const updatePath = useCallback(() => {
    if (!containerRef.current) return
    const containerRect = containerRef.current.getBoundingClientRect()
    const containerW = containerRect.width
    const points = []

    records.forEach((_, idx) => {
      const nodeEl = nodeRefs.current[idx]
      if (nodeEl) {
        const rect = nodeEl.getBoundingClientRect()
        points.push({
          x: rect.left + rect.width / 2 - containerRect.left,
          y: rect.top + rect.height / 2 - containerRect.top
        })
      }
    })

    if (points.length < 2) return

    const midX = containerW * 0.5
    const first = points[0]
    const entryY = Math.max(0, first.y - 46)

    // Start from top-center under the masthead and curve smoothly into the first node
    let d = `M ${midX} ${entryY} C ${midX} ${entryY + 24}, ${first.x} ${first.y - 24}, ${first.x} ${first.y}`

    // Connect consecutive staggered nodes with smooth serpentine S-curves
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i]
      const p2 = points[i + 1]
      const dy = p2.y - p1.y
      const dx = Math.abs(p2.x - p1.x)

      if (dx > 20) {
        // Desktop alternating left <-> right: pronounced smooth S-curve across the center corridor
        const cp1x = p1.x
        const cp1y = p1.y + dy * 0.58
        const cp2x = p2.x
        const cp2y = p2.y - dy * 0.58
        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
      } else {
        // Mobile single-column: gentle alternating wave
        const wave = i % 2 === 0 ? 18 : -10
        const cp1x = p1.x + wave
        const cp1y = p1.y + dy * 0.4
        const cp2x = p2.x + wave
        const cp2y = p2.y - dy * 0.4
        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
      }
    }

    // Curve smoothly back toward center beyond the final node
    const last = points[points.length - 1]
    d += ` C ${last.x} ${last.y + 24}, ${midX} ${last.y + 24}, ${midX} ${last.y + 46}`

    if (d !== prevPathDRef.current) {
      prevPathDRef.current = d
      setPathD(d)

      // Measure path length after setting the new path so scroll drawing works
      requestAnimationFrame(() => {
        if (progressPathRef.current) {
          try {
            const len = progressPathRef.current.getTotalLength()
            pathLengthRef.current = len
            progressPathRef.current.style.strokeDasharray = `${len}`
            progressPathRef.current.style.strokeDashoffset = `${len}`
          } catch (e) {}
        }
      })
    }
  }, [records])

  // Measure path length and initialize SVG stroke dasharray (with retry for DOM readiness)
  // NOTE: This effect is intentionally placed before updateFocalStates definition
  // and must NOT reference it in dependencies to avoid temporal dead zone.
  useEffect(() => {
    if (!progressPathRef.current || !pathD) return
    const measure = () => {
      try {
        const len = progressPathRef.current.getTotalLength()
        if (len > 0) {
          pathLengthRef.current = len
          progressPathRef.current.style.strokeDasharray = `${len}`
          progressPathRef.current.style.strokeDashoffset = `${len}`
        }
      } catch (e) {
        console.warn('SVG path measurement error:', e)
      }
    }
    // Measure twice — once now, once after a frame — to handle rendering delays
    measure()
    const raf = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(raf)
  }, [pathD])

  // Continuous Focal Scroll Tracker: handles "come and fade" spotlight lifecycle
  const updateFocalStates = useCallback(() => {
    if (!containerRef.current) return
    const windowH = window.innerHeight
    const containerRect = containerRef.current.getBoundingClientRect()
    const focalY = windowH * 0.5
    const band = windowH * 0.32

    let closestIdx = 0
    let minDelta = Infinity

    const newStates = {}
    const newActiveNodes = {}

    // Measure stable non-transformed .zigzag-row elements to prevent CSS transform feedback loops
    rowRefs.current.forEach((rowEl, idx) => {
      if (!rowEl) return
      const rect = rowEl.getBoundingClientRect()
      const cardMidY = rect.top + rect.height / 2
      const delta = cardMidY - focalY
      const absDelta = Math.abs(delta)

      if (absDelta < minDelta) {
        minDelta = absDelta
        closestIdx = idx
      }

      // Card 01 immediate visibility when scrolling down from Journey to eliminate gap
      if (idx === 0 && containerRect.top < windowH * 0.88 && delta < band) {
        if (delta < -band) {
          newStates[idx] = 'scrolled-past'
          newActiveNodes[idx] = true
        } else {
          newStates[idx] = 'in-focus'
          newActiveNodes[idx] = true
        }
      } else if (
        idx === records.length - 1 &&
        rect.top < windowH * 0.88 &&
        rect.bottom > windowH * 0.12
      ) {
        // Keep the final milestone illuminated while resting at the end of the timeline
        newStates[idx] = 'in-focus'
        newActiveNodes[idx] = true
      } else if (absDelta <= band) {
        // In focal spotlight: ACTIVE
        newStates[idx] = 'in-focus'
        newActiveNodes[idx] = true
      } else if (delta < -band) {
        // Scrolled above focal center: FADES OUT
        newStates[idx] = 'scrolled-past'
        newActiveNodes[idx] = true
      } else {
        // Waiting below focal center: NOT REACHED YET
        newStates[idx] = 'waiting'
        newActiveNodes[idx] = false
      }
    })

    setCardStates((prev) => {
      const keys = Object.keys(newStates)
      if (keys.length === Object.keys(prev).length && keys.every((k) => prev[k] === newStates[k])) {
        return prev
      }
      return newStates
    })
    setActiveNodes((prev) => {
      const keys = Object.keys(newActiveNodes)
      if (keys.length === Object.keys(prev).length && keys.every((k) => prev[k] === newActiveNodes[k])) {
        return prev
      }
      return newActiveNodes
    })
    setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx))

    // Update progress path drawing and tracer head location
    if (progressPathRef.current && pathLengthRef.current) {
      const firstNode = nodeRefs.current[0]?.getBoundingClientRect()
      const lastNode = nodeRefs.current[records.length - 1]?.getBoundingClientRect()
      if (firstNode && lastNode) {
        const totalSpan = lastNode.top - firstNode.top
        const currentDist = focalY - firstNode.top
        const p = Math.max(0, Math.min(1, currentDist / (totalSpan || 1)))
        const totalLen = pathLengthRef.current
        const drawLen = totalLen * p
        progressPathRef.current.style.strokeDashoffset = `${totalLen - drawLen}`

        if (tracerRef.current) {
          try {
            if (p > 0.005) {
              const pt = progressPathRef.current.getPointAtLength(drawLen)
              tracerRef.current.setAttribute('cx', pt.x)
              tracerRef.current.setAttribute('cy', pt.y)
              tracerRef.current.style.opacity = '1'
            } else {
              tracerRef.current.style.opacity = '0'
            }
          } catch (e) {}
        }
      }
    }
  }, [records])

  // Scroll listener with requestAnimationFrame
  useEffect(() => {
    let rafId = null

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          updateFocalStates()
          rafId = null
        })
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    updateFocalStates()

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [updateFocalStates])

  // Recalculate curve on resize or DOM changes
  useEffect(() => {
    updatePath()
    const timer = setTimeout(() => {
      updatePath()
      updateFocalStates()
    }, 120)

    const resizeHandler = () => {
      updatePath()
      updateFocalStates()
    }
    window.addEventListener('resize', resizeHandler, { passive: true })

    let ro = null
    if (window.ResizeObserver && containerRef.current) {
      ro = new ResizeObserver(() => {
        updatePath()
      })
      ro.observe(containerRef.current)
    }

    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', resizeHandler)
      if (ro) ro.disconnect()
    }
  }, [updatePath, updateFocalStates])

  // Smooth scroll to a specific card when clicking a stepper chip
  const scrollToCard = (idx) => {
    const cardEl = cardRefs.current[idx]
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Toggle expanded details for experience records
  const toggleExpand = (id) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }))
    setTimeout(() => {
      updatePath()
      updateFocalStates()
    }, 60)
    setTimeout(() => {
      updatePath()
      updateFocalStates()
    }, 340)
  }

  return (
    <Section id="records" img="education.jpg">
      {/* Anchor targets to preserve backward compatibility with #education and #experience hash links */}
      <span id="education" className="records-compat-anchor" aria-hidden="true" />
      <span id="experience" className="records-compat-anchor" aria-hidden="true" />

      <div className="records-layout-container">
        <div className="records-content-wrap">
          {/* Section Masthead: Simplified Thematic Label & Main Heading */}
          <div className="records-masthead">
            <div className="hero-series-badge">
              <span className="series-pill">
                <span className="series-pill-dot" />
                HAWKINS ARCHIVE · DOSSIER 004
              </span>
            </div>

            <div className="hero-title-group">
              <h2 className="section-name-heading">EDUCATION &amp; EXPERIENCE</h2>
            </div>

            {/* Quick-Hop Milestone Stepper Bar */}
            <div className="records-milestone-stepper" role="tablist" aria-label="Timeline Milestones">
              {records.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`records-step-pill ${activeIdx === idx ? 'step-active' : ''}`}
                  onClick={() => scrollToCard(idx)}
                  title={`${item.title} (${item.period})`}
                >
                  <span className="step-num">0{idx + 1}</span>
                  <span className="step-dot" />
                  <span className="step-year">
                    {item.period.includes('Present') ? 'NOW' : item.period.split('–')[0].trim().slice(-4)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Continuous Zigzag Serpentine Timeline */}
          <div className="zigzag-timeline-wrapper" ref={containerRef}>
            {/* SVG Canvas with Curved Serpent Tracks */}
            <svg className="zigzag-svg-canvas" aria-hidden="true">
              <defs>
                <filter id="zigzagRedGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {pathD && (
                <>
                  <path ref={basePathRef} className="zigzag-base-path" d={pathD} />
                  <path
                    ref={progressPathRef}
                    className="zigzag-progress-path"
                    d={pathD}
                    filter="url(#zigzagRedGlow)"
                  />
                  <circle
                    ref={tracerRef}
                    className="zigzag-tracer-head"
                    r="6.5"
                    cx="-999"
                    cy="-999"
                  />
                </>
              )}
            </svg>

            {/* Alternating Left-Right Timeline Cards */}
            <div className="zigzag-timeline-list">
              {records.map((item, idx) => {
                const isLeft = idx % 2 === 0
                const isEdu = item.category === 'education'
                const isNodeActive = Boolean(activeNodes[idx])
                const isExpanded = Boolean(expandedMap[item.id])
                const cardState = cardStates[idx] || (idx === 0 ? 'in-focus' : 'waiting')

                return (
                  <div
                    key={item.id}
                    ref={(el) => (rowRefs.current[idx] = el)}
                    className={`zigzag-row ${isLeft ? 'zigzag-row-left' : 'zigzag-row-right'} ${
                      isEdu ? 'row-kind-education' : 'row-kind-experience'
                    }`}
                  >
                    {/* Glowing Timeline Node Anchor */}
                    <div
                      className="zigzag-node-anchor"
                      ref={(el) => (nodeRefs.current[idx] = el)}
                      data-index={idx}
                    >
                      <div className={`zigzag-node-dot ${isNodeActive ? 'node-active' : ''}`}>
                        <div className="zigzag-dot-core" />
                        <div className="zigzag-dot-pulse" />
                      </div>
                      <span className="zigzag-step-tag">0{idx + 1}</span>
                    </div>

                    {/* Timeline Event Card (Animated: Comes and Fades) */}
                    <div
                      className={`zigzag-card ${isLeft ? 'side-left' : 'side-right'} card-${cardState}`}
                      ref={(el) => (cardRefs.current[idx] = el)}
                      data-index={idx}
                    >
                      {/* Top Bar with Category, Period, and Status/Score Pill */}
                      <div className="zigzag-card-topbar">
                        <div className="zigzag-category-cluster">
                          <span className={`zigzag-category-pill ${isEdu ? 'cat-edu' : 'cat-exp'}`}>
                            {isEdu ? '⚡ ' : '◈ '}
                            {item.categoryLabel}
                          </span>
                          <span className="zigzag-period-badge">{item.period}</span>
                        </div>

                        <div className="zigzag-status-cluster">
                          {item.status && (
                            <span className="zigzag-status-tag">{item.status}</span>
                          )}
                          {item.score && (
                            <span className="zigzag-score-pill">{item.score}</span>
                          )}
                        </div>
                      </div>

                      {/* Card Content Body */}
                      <div className="zigzag-card-body">
                        <h3 className="zigzag-card-title">{item.title}</h3>
                        <p className="zigzag-card-org">{item.organization}</p>

                        {/* Education Details Subline */}
                        {item.details && (
                          <div className="zigzag-details-subline">
                            <span className="zigzag-details-text">{item.details}</span>
                          </div>
                        )}

                        {/* Experience Description & Bullets */}
                        {!isEdu && (
                          <div className="zigzag-experience-details">
                            <p className="zigzag-short-desc">{item.shortDesc}</p>

                            {item.bullets && item.bullets.length > 0 && (
                              <div className={`zigzag-expanded-panel ${isExpanded ? 'panel-open' : ''}`}>
                                <ul className="zigzag-bullet-list">
                                  {item.bullets.map((b, bIdx) => (
                                    <li key={bIdx} className="zigzag-bullet-item">
                                      {b}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {item.bullets && item.bullets.length > 0 && (
                              <button
                                type="button"
                                className="zigzag-expand-btn"
                                onClick={() => toggleExpand(item.id)}
                                aria-expanded={isExpanded}
                              >
                                {isExpanded ? '− COLLAPSE DISPATCH' : '+ EXPAND DISPATCH'}
                              </button>
                            )}
                          </div>
                        )}

                        {/* College Coursework Chips */}
                        {isEdu && item.coursework && item.coursework.length > 0 && (
                          <div className="zigzag-coursework-group">
                            <span className="zigzag-group-heading">Relevant Coursework:</span>
                            <div className="zigzag-chips-cluster">
                              {item.coursework.map((chip) => (
                                <span key={chip} className="role-chip zigzag-chip">
                                  {chip}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Experience Tech Stack Chips */}
                        {!isEdu && item.tags && item.tags.length > 0 && (
                          <div className="zigzag-chips-cluster tech-cluster">
                            {item.tags.map((tag) => (
                              <span key={tag} className="role-chip zigzag-chip tag-chip">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
