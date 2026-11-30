import React, { useState, useEffect } from 'react'
//port ThemeToggle from './ThemeToggle'
import '../styles/Navbar.css'

export const NAV_ITEMS = [
  ['home', 'Home'],
  ['story', 'My Story'],
  ['records', 'Records'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['certs', 'Certificates'],
  ['connect', 'Find Me'],
  ['contact', 'Next Chapter']
]

export default function Navbar({ activeSection = 'home', onGoToLanding }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const handleResize = () => {
      if (window.innerWidth > 820) setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('resize', handleResize)
    }
  }, [menuOpen])

  const handleLogoClick = (e) => {
    e.preventDefault()
    setMenuOpen(false)
    if (onGoToLanding) {
      onGoToLanding()
    } else {
      window.location.hash = '#landing'
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <nav className={menuOpen ? 'nav-menu-open' : ''}>
      <a
        className="logo"
        href="#landing"
        onClick={handleLogoClick}
        title="Return to Character Intro Landing"
      >
        HEMA.EXE
      </a>
      <button
        type="button"
        className={`nav-toggle ${menuOpen ? 'is-open' : ''}`}
        onClick={() => setMenuOpen((o) => !o)}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
      >
        <span />
        <span />
        <span />
      </button>
      <div className={`nav-right ${menuOpen ? 'is-open' : ''}`}>
        <ul>
          {NAV_ITEMS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={activeSection === id ? 'on' : ''}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

