import React from 'react'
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
  const handleLogoClick = (e) => {
    e.preventDefault()
    if (onGoToLanding) {
      onGoToLanding()
    } else {
      window.location.hash = '#landing'
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <nav>
      <a
        className="logo"
        href="#landing"
        onClick={handleLogoClick}
        title="Return to Character Intro Landing"
      >
        HEMA.EXE
      </a>
      <div className="nav-right">
        <ul>
          {NAV_ITEMS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={activeSection === id ? 'on' : ''}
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

