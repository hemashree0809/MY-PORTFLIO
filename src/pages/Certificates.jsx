import React, { useState, useEffect, useMemo, useRef } from 'react'
import Section from '../components/Section'
import { P } from '../data/portfolioData'
import { parseCredentialItem, isValidVerificationUrl, CERTIFICATE_CATEGORIES } from '../utils/credentialMeta'
import '../styles/Certificates.css'

const ARCHIVE_PAGE_SIZE = 9

function parseYearValue(dateStr) {
  if (!dateStr) return 0
  const parsed = Date.parse(String(dateStr).replace(/(\d+)(st|nd|rd|th)/gi, '$1'))
  if (!Number.isNaN(parsed)) return parsed
  const m = String(dateStr).match(/(\d{4})/)
  return m ? new Date(parseInt(m[1], 10), 0, 1).getTime() : 0
}

export default function Certificates({ certificates = [], items = [] }) {
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [previewCert, setPreviewCert] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')
  const [visibleCount, setVisibleCount] = useState(ARCHIVE_PAGE_SIZE)

  const previewCloseRef = useRef(null)
  const archiveCloseRef = useRef(null)
  const lastFocusedRef = useRef(null)
  const flyTrackRef = useRef(null)
  const flyCardRefs = useRef([])

  // Parse all certificate, hackathon, and research records
  const { publishedCerts, flyItems } = useMemo(() => {
    const parsedAll = (items && items.length > 0 ? items : certificates).map(parseCredentialItem).filter(Boolean)

    const certs = parsedAll
      .filter((r) => r.kind === 'certificate' && r.recordType === 'certificate' && r.isPublished !== false)

    const explicitlyFeatured = certs.filter((c) => c.isFeatured)
    const featured = (explicitlyFeatured.length > 0 ? explicitlyFeatured : certs)
      .slice()
      .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99))
      .slice(0, 6)

    const dbHackathons = parsedAll.filter((r) => r.recordType === 'hackathon' && r.isPublished !== false)
    const dbResearch = parsedAll.filter((r) => r.recordType === 'research' && r.isPublished !== false)

    const hackList = (dbHackathons.length > 0 ? dbHackathons : (P.hackathons || []))
      .filter((h) => !/protothon|quantathon|saveetha/i.test(h.title || ''))
      .map((h) => ({
        ...h,
        issuer: h.organization || h.issuer || '',
        issueDate: [h.role, h.eventDate].filter(Boolean).join(' · '),
        category: 'Hackathons & Competitions',
        verifyUrl: h.evidenceUrl || h.verifyUrl || ''
      }))

    const confList = (dbResearch.length > 0 ? dbResearch : (P.conferences || []))
      .map((c) => ({
        ...c,
        issuer: c.organization || c.issuer || '',
        issueDate: [c.role, c.eventDate].filter(Boolean).join(' · '),
        category: 'Research & Conferences',
        verifyUrl: c.publicationUrl || c.evidenceUrl || c.verifyUrl || ''
      }))

    return {
      publishedCerts: certs,
      flyItems: [...featured, ...hackList, ...confList]
    }
  }, [certificates, items])

  // 3D Fly-Through scroll animation (adapted from Effects set 3.html)
  useEffect(() => {
    const count = flyItems.length
    if (count === 0) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const FG = 780
    let rafId = null

    const updateFly = () => {
      const trackEl = flyTrackRef.current
      if (!trackEl) return

      const rect = trackEl.getBoundingClientRect()
      const scrollable = Math.max(1, rect.height - window.innerHeight)
      const f = Math.min(1, Math.max(0, -rect.top / scrollable))
      const xSpread = window.innerWidth <= 680 ? window.innerWidth * 0.08 : Math.min(window.innerWidth * 0.2, 240)

      const maxTravel = Math.max(1, count - 1)

      flyCardRefs.current.forEach((cardEl, i) => {
        if (!cardEl) return
        const z = -i * FG + f * maxTravel * FG
        const baseX = (i % 2 ? 1 : -1) * xSpread
        // Compensate perspective X-magnification for positive Z so cards zoom straight at left-center / right-center
        const x = z > 0 ? baseX * Math.max(0.2, (950 - z) / 950) : baseX
        const y = 0

        let opacity = Math.min(1, Math.max(0, (z + 2400) / 900))
        if (z > 0) opacity = Math.max(0, 1 - z / 460)

        const isFocused = z >= -260 && z <= 180 && opacity > 0.75
        cardEl.classList.toggle('is-fly-focused', isFocused)
        cardEl.style.opacity = `${opacity}`
        cardEl.style.transform = `translate3d(${x}px, ${y}px, ${z}px)`
        cardEl.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible'
        cardEl.style.pointerEvents = opacity > 0.35 ? 'auto' : 'none'
        cardEl.style.zIndex = `${Math.round(1000 + z)}`
      })
    }

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          updateFly()
          rafId = null
        })
      }
    }

    updateFly()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [flyItems])

  // Dynamic non-empty categories for archive filter bar
  const availableCategories = useMemo(() => {
    const present = new Set(publishedCerts.map((c) => c.category || 'Other'))
    const ordered = CERTIFICATE_CATEGORIES.filter((cat) => present.has(cat))
    // Include any custom category if added dynamically
    present.forEach((cat) => {
      if (!ordered.includes(cat)) ordered.push(cat)
    })
    return ['All', ...ordered]
  }, [publishedCerts])

  // Filtered & sorted archive list
  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return publishedCerts
      .filter((cert) => {
        const matchesCat = selectedCategory === 'All' || (cert.category || 'Other') === selectedCategory
        if (!matchesCat) return false
        if (!q) return true
        return (
          (cert.title || '').toLowerCase().includes(q) ||
          (cert.issuer || '').toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const ya = parseYearValue(a.issueDate)
        const yb = parseYearValue(b.issueDate)
        return sortOrder === 'newest' ? yb - ya : ya - yb
      })
  }, [publishedCerts, searchQuery, selectedCategory, sortOrder])

  const paginatedArchive = filteredArchive.slice(0, visibleCount)

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(ARCHIVE_PAGE_SIZE)
  }, [searchQuery, selectedCategory, sortOrder])

  // Keyboard Escape-to-close & focus management
  useEffect(() => {
    if (!previewCert && !archiveOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewCert) {
          setPreviewCert(null)
        } else if (archiveOpen) {
          setArchiveOpen(false)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewCert, archiveOpen])

  useEffect(() => {
    if (previewCert) {
      setZoom(1)
      setTimeout(() => previewCloseRef.current?.focus(), 20)
    } else if (archiveOpen) {
      setTimeout(() => archiveCloseRef.current?.focus(), 20)
    } else if (lastFocusedRef.current) {
      lastFocusedRef.current.focus?.()
      lastFocusedRef.current = null
    }
  }, [previewCert, archiveOpen])

  const openPreview = (cert) => {
    lastFocusedRef.current = document.activeElement
    setPreviewCert(cert)
  }

  const openArchive = () => {
    lastFocusedRef.current = document.activeElement
    setArchiveOpen(true)
  }

  const hasImagePreview = (cert) => {
    const img = cert?.image_url || ''
    return Boolean(img) && !/\.pdf(\?|$)/i.test(img)
  }

  const isPdfOnly = (cert) => {
    if (hasImagePreview(cert)) return false
    const target = cert?.pdfUrl || cert?.image_url || ''
    return /\.pdf(\?|$)/i.test(target)
  }

  const renderCertificateCard = (cert, idx, isArchive = false) => {
    const hasVerify = isValidVerificationUrl(cert.verifyUrl)
    const hasImage = hasImagePreview(cert)

    return (
      <article
        key={cert.id || `${cert.title}-${idx}`}
        className="cert-card"
        style={!isArchive ? { transitionDelay: `${idx * 60}ms` } : undefined}
      >
        <div className="cert-card-top">
          <span className="cert-dossier-num">DOSSIER FILE // {String(idx + 1).padStart(2, '0')}</span>
          <span className="cert-category-pill">{cert.category || 'Other'}</span>
        </div>

        {/* Certificate Thumbnail */}
        <button
          type="button"
          className="cert-thumb-btn"
          onClick={() => openPreview(cert)}
          aria-label={`View ${cert.title} certificate`}
        >
          {hasImage ? (
            <img
              src={cert.image_url}
              alt={`${cert.title} certificate`}
              className="cert-thumb-img"
              loading="lazy"
            />
          ) : (
            <div className="cert-thumb-fallback">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
              </svg>
              <span className="cert-fallback-issuer">{cert.issuer || 'Credential'}</span>
            </div>
          )}
        </button>

        {/* Card Body */}
        <div className="cert-card-body">
          <h3 className="cert-card-title">{cert.title}</h3>
          <div className="cert-card-meta">
            <span className="cert-issuer-name">{cert.issuer}</span>
            {cert.issueDate && <span className="cert-issue-date">{cert.issueDate}</span>}
          </div>

          <div className="cert-card-actions">
            <button
              type="button"
              className="cert-action-btn cert-view-btn"
              onClick={() => openPreview(cert)}
            >
              VIEW CERTIFICATE
            </button>
            {hasVerify && (
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noreferrer"
                className="cert-action-btn cert-verify-btn"
              >
                VERIFY CREDENTIAL ↗
              </a>
            )}
          </div>
        </div>
      </article>
    )
  }

  return (
    <Section id="certs" img="certs.jpg">
      <div className="certs-layout-container">
        <div className="certs-content-wrap rv">
          {/* 1 & 2. 3D Fly-Through Stage for Featured Certificates, Saveetha Hackathon & AIAIA 2026 */}
          <div
            ref={flyTrackRef}
            className="certs-fly-section"
            style={{ '--fly-height': `${Math.max(220, 110 + flyItems.length * 64)}vh` }}
          >
            <div className="certs-fly-sticky">
              {/* Pinned Section Headings */}
              <div className="certs-fly-header">
                <div className="hero-series-badge">
                  <span className="series-pill">
                    <span className="series-pill-dot" />
                    HAWKINS LAB · CREDENTIAL ARCHIVE
                  </span>
                </div>

                <div className="hero-title-group">
                  <h2 className="section-name-heading">CERTIFICATIONS &amp; ACHIEVEMENTS</h2>
                </div>
              </div>

              {/* 3D Perspective Cards Tunnel */}
              {flyItems.length > 0 && (
                <div className="certs-fly-tunnel">
                  {flyItems.map((item, idx) => (
                    <div
                      key={item.id || `${item.title}-${idx}`}
                      ref={(el) => (flyCardRefs.current[idx] = el)}
                      className="cert-fly-item"
                    >
                      {renderCertificateCard(item, idx, false)}
                    </div>
                  ))}
                </div>
              )}

              {/* 3. Pinned Explore Full Certificate Archive CTA */}
              {publishedCerts.length > 0 && (
                <div className="certs-fly-footer">
                  <button
                    type="button"
                    className="btn-hero-primary certs-archive-cta-btn"
                    onClick={openArchive}
                  >
                    <span>EXPLORE FULL CERTIFICATE ARCHIVE ({publishedCerts.length})</span>
                    <span className="btn-arrow-icon">→</span>
                  </button>

                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Certificate Archive Modal */}
      {archiveOpen && (
        <div
          className="cert-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Full Certificate Archive"
          onClick={(e) => {
            if (e.target === e.currentTarget) setArchiveOpen(false)
          }}
        >
          <div className="cert-archive-modal">
            <div className="cert-modal-header">
              <div>
                <span className="series-pill">HAWKINS LAB · COMPLETE ARCHIVE</span>
                <h3 className="cert-modal-title">
                  ALL PUBLISHED CERTIFICATES ({publishedCerts.length})
                </h3>
              </div>
              <button
                ref={archiveCloseRef}
                type="button"
                className="cert-modal-close"
                onClick={() => setArchiveOpen(false)}
                aria-label="Close certificate archive"
              >
                ✕
              </button>
            </div>

            {/* Search, Category Filter & Sort Controls */}
            <div className="archive-controls-bar">
              <input
                type="search"
                className="archive-search-input"
                placeholder="Search by certificate or organization..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search certificates"
              />
              <select
                className="archive-sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort certificates"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <div className="archive-category-pills" role="tablist" aria-label="Filter by category">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`archive-cat-pill ${selectedCategory === cat ? 'is-active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Archive Grid or Empty State */}
            <div className="archive-scroll-body">
              {paginatedArchive.length > 0 ? (
                <>
                  <div className="certs-grid archive-grid">
                    {paginatedArchive.map((cert, idx) => renderCertificateCard(cert, idx, true))}
                  </div>
                  {filteredArchive.length > visibleCount && (
                    <div className="archive-load-more-row">
                      <button
                        type="button"
                        className="cert-action-btn cert-view-btn"
                        onClick={() => setVisibleCount((c) => c + ARCHIVE_PAGE_SIZE)}
                      >
                        LOAD MORE ({filteredArchive.length - visibleCount} REMAINING)
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="archive-empty-state">
                  <p>No certificates match your current search or category filter.</p>
                  <button
                    type="button"
                    className="cert-action-btn cert-view-btn"
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedCategory('All')
                    }}
                  >
                    RESET FILTERS
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Certificate Preview Modal (Image / PDF + Zoom Controls) */}
      {previewCert && (
        <div
          className="cert-modal-backdrop cert-preview-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${previewCert.title} preview`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewCert(null)
          }}
        >
          <div className="cert-preview-modal">
            <div className="cert-modal-header">
              <div>
                <span className="cert-category-pill">{previewCert.category || 'Other'}</span>
                <h3 className="cert-modal-title">{previewCert.title}</h3>
                <p className="cert-preview-submeta">
                  {previewCert.issuer}
                  {previewCert.issueDate ? ` · ${previewCert.issueDate}` : ''}
                  {previewCert.credentialId ? ` · ID: ${previewCert.credentialId}` : ''}
                </p>
              </div>
              <button
                ref={previewCloseRef}
                type="button"
                className="cert-modal-close"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
              >
                ✕
              </button>
            </div>

            <div className="cert-preview-toolbar">
              {hasImagePreview(previewCert) && (
                <div className="zoom-controls">
                  <button
                    type="button"
                    className="zoom-btn"
                    onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                    aria-label="Zoom out"
                  >
                    −
                  </button>
                  <span className="zoom-readout">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    className="zoom-btn"
                    onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                    aria-label="Zoom in"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="zoom-btn"
                    onClick={() => setZoom(1)}
                  >
                    Reset
                  </button>
                </div>
              )}

              <div className="cert-preview-toolbar-actions">
                {previewCert.pdfUrl && (
                  <a
                    href={previewCert.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cert-action-btn cert-view-btn"
                  >
                    OPEN PDF ↗
                  </a>
                )}

                {isValidVerificationUrl(previewCert.verifyUrl) && (
                  <a
                    href={previewCert.verifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cert-action-btn cert-verify-btn"
                  >
                    VERIFY CREDENTIAL ↗
                  </a>
                )}
              </div>
            </div>

            <div className="cert-preview-stage">
              {isPdfOnly(previewCert) ? (
                <iframe
                  src={previewCert.pdfUrl || previewCert.image_url}
                  title={`${previewCert.title} PDF`}
                  className="cert-preview-pdf"
                />
              ) : hasImagePreview(previewCert) ? (
                <img
                  src={previewCert.image_url}
                  alt={previewCert.title}
                  className="cert-preview-img"
                  style={{ transform: `scale(${zoom})` }}
                />
              ) : (
                <div className="cert-preview-empty">
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <p className="cert-preview-empty-title">{previewCert.title}</p>
                  <p className="cert-preview-empty-sub">
                    Issued by {previewCert.issuer}
                    {previewCert.issueDate ? ` (${previewCert.issueDate})` : ''}
                  </p>
                  <p className="cert-preview-empty-hint">
                    Upload a certificate image or PDF in the Admin panel to display the document here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Section>
  )
}
