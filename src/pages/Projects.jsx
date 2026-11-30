import React, { useMemo, useState } from 'react'
import Section from '../components/Section'
import { defaults } from '../data/portfolioData'
import '../styles/Projects.css'

const APPROVED_ORDER = [
  { key: 'ismo', aliases: ['ismo'] },
  { key: 'tripmate ai', aliases: ['tripmate ai', 'tripmate'] },
  { key: 'css parser', aliases: ['css parser'] },
  { key: 'todo app', aliases: ['todo app', 'todo'] }
]

const isValidSpecificUrl = (url) => {
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim().replace(/\/+$/, '')
  if (!trimmed || trimmed === '#') return false
  // Do not redirect projects to the generic GitHub profile root
  if (/^https?:\/\/(www\.)?github\.com\/hemashree0809$/i.test(trimmed)) return false
  return true
}

export default function Projects({ projects = [] }) {
  const [pendingNotice, setPendingNotice] = useState(null)

  const curatedProjects = useMemo(() => {
    const defaultProjects = defaults.filter((d) => d.kind === 'project')

    return APPROVED_ORDER.map(({ key, aliases }, idx) => {
      const fallback = defaultProjects[idx]
      const matched = (projects || []).find((item) => {
        const title = (item.title || '').trim().toLowerCase()
        return aliases.some((alias) => title === alias || title.startsWith(alias))
      })

      const merged = matched
        ? {
          ...fallback,
          ...matched,
          // Preserve curated fallback copy & URLs when DB fields are blank
          subtitle: matched.subtitle || fallback.subtitle,
          description: matched.description || fallback.description,
          tech: matched.tech || fallback.tech,
          sourceUrl: matched.sourceUrl || fallback.sourceUrl,
          demoUrl: matched.demoUrl || fallback.demoUrl,
          image_url: matched.image_url || fallback.image_url
        }
        : fallback

      return {
        ...merged,
        caseNumber: `CASE 0${idx + 1}`
      }
    }).filter(Boolean)
  }, [projects])

  const handlePendingClick = (e, key, title) => {
    e.stopPropagation()
    e.currentTarget.blur()
    const id = `${title}-${key}`
    setPendingNotice(id)
    setTimeout(() => {
      setPendingNotice((prev) => (prev === id ? null : prev))
    }, 1800)
  }

  const renderActions = (proj) => {
    const isTripMate = (proj.title || '').toLowerCase().includes('tripmate')
    const githubUrl = isValidSpecificUrl(proj.sourceUrl)
      ? proj.sourceUrl
      : isValidSpecificUrl(proj.githubUrl)
        ? proj.githubUrl
        : isValidSpecificUrl(proj.link)
          ? proj.link
          : null
    const demoUrl = isValidSpecificUrl(proj.demoUrl) ? proj.demoUrl : null

    const buttons = [
      ...(githubUrl
        ? [
          {
            key: 'github',
            label: 'GitHub',
            url: githubUrl,
            icon: (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            )
          }
        ]
        : []),
      ...(!isTripMate
        ? [
          {
            key: 'demo',
            label: 'Demo',
            url: demoUrl,
            icon: (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            )
          }
        ]
        : [])
    ]

    return (
      <div className="focus-card-actions">
        {buttons.map((btn) => {
          const isNoticed = pendingNotice === `${proj.title}-${btn.key}`
          return btn.url ? (
            <a
              key={btn.key}
              href={btn.url}
              target="_blank"
              rel="noreferrer"
              className={`focus-action-btn focus-btn-${btn.key}`}
            >
              {btn.icon}
              <span>{btn.label}</span>
            </a>
          ) : (
            <button
              key={btn.key}
              type="button"
              onClick={(e) => handlePendingClick(e, btn.key, proj.title)}
              className={`focus-action-btn focus-btn-${btn.key} is-unlinked`}
              title={`Add ${proj.title} ${btn.label} URL in portfolioData.js`}
            >
              {btn.icon}
              <span>{isNoticed ? 'URL Soon' : btn.label}</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <Section id="projects" img="projects.jpg">
      <div className="projects-layout-container">
        <div className="projects-content-wrap rv">
          {/* Simplified Thematic Label */}
          <div className="hero-series-badge">
            <span className="series-pill">
              <span className="series-pill-dot" />
              HAWKINS LAB · CLASSIFIED FILES
            </span>
          </div>

          {/* Simplified Main Heading */}
          <div className="hero-title-group">
            <h2 className="section-name-heading">THE CASE FILES</h2>
          </div>

          {/* Focus Siblings Row: Even Square Cards + Slide-Up Description on Hover */}
          <div className="projects-focus-row">
            {curatedProjects.map((p, idx) => {
              const techList = p.tech
                ? p.tech.split(/[,·]/).map((t) => t.trim()).filter(Boolean)
                : []
              const actions = renderActions(p)
              const projectSlug = (p.title || '').toLowerCase().includes('ismo')
                ? 'ismo'
                : (p.title || '').toLowerCase().includes('tripmate')
                  ? 'tripmate'
                  : (p.title || '').toLowerCase().includes('css')
                    ? 'css-parser'
                    : (p.title || '').toLowerCase().includes('todo')
                      ? 'todo'
                      : p.id || `proj-${idx}`

              return (
                <article
                  key={p.id || p.caseNumber}
                  className="project-focus-card"
                  data-project-id={projectSlug}
                  style={{ '--i': idx }}
                  tabIndex={0}
                >
                  {/* Full-Card Visual Cover (Screenshot or Minimal Typography Cover) */}
                  <div
                    className={`focus-card-bg ${p.image_url ? 'has-screenshot' : 'typo-cover'}`}
                    style={p.image_url ? { backgroundImage: `url(${p.image_url})` } : {}}
                  />

                  {/* Top Case Badge */}
                  <div className="focus-card-top">
                    <span className="focus-case-badge">{p.caseNumber}</span>
                  </div>

                  {/* Center Typographic Cover Mark (only when no screenshot) */}
                  {!p.image_url && (
                    <div className="typo-cover-mark" aria-hidden="true">
                      <span className="typo-cover-title">{p.title}</span>
                    </div>
                  )}

                  {/* Bottom Resting Area + Hover Slide-Up Description Panel */}
                  <div className="focus-card-drawer">
                    <div className="focus-drawer-head">
                      <h3 className="focus-card-title">{p.title}</h3>
                      <p className="focus-card-subtitle">{p.subtitle}</p>
                    </div>

                    {/* Pops up smoothly from the bottom on hover/focus */}
                    <div className="focus-drawer-reveal">
                      <div className="focus-drawer-reveal-inner">
                        <p className="focus-card-desc">{p.description}</p>

                        {techList.length > 0 && (
                          <div className="focus-tech-row">
                            {techList.map((tech) => (
                              <span key={tech} className="focus-tech-chip">
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {actions && <div className="focus-drawer-actions">{actions}</div>}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </Section>
  )
}
