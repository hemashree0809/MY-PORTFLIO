import React, { useEffect, useState, useMemo, useRef } from 'react'
import { defaults } from './data/portfolioData'
import { listItems } from './db'

// Components
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SplashCursor from './components/SplashCursor.jsx'
import AtmosphericParticles from './components/AtmosphericParticles.jsx'
import LandingHero from './components/LandingHero.jsx'
import DemogorgonPet from './components/DemogorgonPet.jsx'

// Section Pages
import Home from './pages/Home'
import About from './pages/About'
import Records from './pages/Records'
import Projects from './pages/Projects'
import Skills from './pages/Skills'
import Certificates from './pages/Certificates'
import Connect from './pages/Connect'
import Contact from './pages/Contact'
import Admin from './pages/Admin'

export default function App() {
  const getInitialLandingState = () => {
    let hash = window.location.hash
    if (hash === '#education' || hash === '#experience') {
      window.location.hash = '#records'
      hash = '#records'
    }
    // Root URL, empty hash, or #landing displays landing page first
    return !hash || hash === '' || hash === '#' || hash === '#landing'
  }

  const [showLanding, setShowLanding] = useState(getInitialLandingState)
  const [isTransitioningToHome, setIsTransitioningToHome] = useState(false)
  const transitionTimerRef = useRef(null)
  const [route, setRoute] = useState(() => {
    const h = window.location.hash
    if (h === '#education' || h === '#experience') return '#records'
    return h || '#home'
  })
  const [items, setItems] = useState(defaults)
  const [activeSection, setActiveSection] = useState('home')

  // Load items from Supabase or fallback to defaults
  const loadData = async () => {
    try {
      const data = await listItems()
      if (data && data.length > 0) {
        setItems(data)
      }
    } catch (e) {
      console.warn('Using default local data:', e)
    }
  }

  // Hash route change listener
  useEffect(() => {
    loadData()
    const handleHashChange = () => {
      let currentHash = window.location.hash
      if (currentHash === '#education' || currentHash === '#experience') {
        window.location.hash = '#records'
        currentHash = '#records'
      }
      setRoute(currentHash || '#home')
      if (currentHash === '#landing' || !currentHash || currentHash === '#') {
        clearTimeout(transitionTimerRef.current)
        setIsTransitioningToHome(false)
        setShowLanding(true)
      } else {
        setShowLanding(false)
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Parallax and scroll reveal observer for main site
  useEffect(() => {
    if (route === '#/admin' || showLanding || isTransitioningToHome) return

    // Ensure home elements are revealed immediately when entering main site
    const initialReveals = document.querySelectorAll('#home .rv, #home .cinematic-reveal')
    initialReveals.forEach((el) => el.classList.add('in'))

    // Reveal animation observer
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
          }
        })
      },
      { threshold: 0.12 }
    )

    const revealElements = document.querySelectorAll('.rv, .cinematic-reveal, .cinematic-reveal-left, .cinematic-reveal-right')
    revealElements.forEach((el) => io.observe(el))

    // Parallax & Directional Scroll Tracker (Optimized with requestAnimationFrame)
    const sections = [...document.querySelectorAll('[data-px]')]
    let ticking = false
    let currentActive = 'home'
    let rafId = null

    const handleScroll = () => {
      if (!ticking) {
        rafId = requestAnimationFrame(() => {
          const innerH = window.innerHeight
          const innerW = window.innerWidth
          const allowParallax = innerW > 900 && !window.matchMedia('(pointer: coarse)').matches
          const thresholdY = innerH * 0.4
          let detectedSection = 'home'

          for (let i = 0; i < sections.length; i++) {
            const s = sections[i]
            const rect = s.getBoundingClientRect()
            const top = rect.top
            const bottom = rect.bottom

            // Only update parallax style on desktop sections near the viewport
            if (allowParallax && top > -innerH * 1.2 && top < innerH * 1.2) {
              s.style.setProperty('--p', `${top}`)
            }
            if (top <= thresholdY) {
              detectedSection = s.id
            }

            // Directional scroll state:
            // top > innerH * 0.30: waiting below (scrolling down from previous page)
            // bottom < innerH * 0.15: exited above (unless it's the final section)
            // otherwise: active and centered in viewport
            if (top > innerH * 0.30) {
              s.classList.add('scroll-below')
              s.classList.remove('scroll-active', 'scroll-above')
            } else if (bottom < innerH * 0.15 && i < sections.length - 1) {
              s.classList.add('scroll-above')
              s.classList.remove('scroll-below', 'scroll-active')
            } else {
              s.classList.add('scroll-active')
              s.classList.remove('scroll-below', 'scroll-above')
            }
          }

          if (detectedSection !== currentActive) {
            currentActive = detectedSection
            setActiveSection(detectedSection)
          }

          ticking = false
        })
        ticking = true
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      io.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [items, route, showLanding, isTransitioningToHome])

  // Mouse spotlight positioning for hero section
  const handleSpotMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  // Navigate from landing page to portfolio home page with simultaneous slide-up
  const handleNavigateHome = () => {
    if (isTransitioningToHome) return
    clearTimeout(transitionTimerRef.current)
    setShowLanding(false)
    setIsTransitioningToHome(true)
    window.location.hash = '#home'
    window.scrollTo({ top: 0, behavior: 'instant' })
    transitionTimerRef.current = setTimeout(() => {
      setIsTransitioningToHome(false)
    }, 820)
  }

  useEffect(() => {
    return () => clearTimeout(transitionTimerRef.current)
  }, [])

  // Filter items by kind
  const projects = useMemo(() => items.filter((i) => i.kind === 'project'), [items])
  const certificates = useMemo(() => items.filter((i) => i.kind === 'certificate'), [items])

  // Admin Route View
  if (route === '#/admin') {
    return <Admin reload={loadData} />
  }

  // Both views are always mounted. During transition, Landing slides up
  // while the Homepage slides up from the bottom simultaneously.
  const landingStageClass = isTransitioningToHome
    ? 'landing-stage is-exiting'
    : showLanding
      ? 'landing-stage'
      : 'landing-stage is-hidden'

  const portfolioStageClass = isTransitioningToHome
    ? 'portfolio-stage is-entering'
    : showLanding
      ? 'portfolio-stage is-parked'
      : 'portfolio-stage'

  const isHomeActive = !showLanding && !isTransitioningToHome

  return (
    <>
      {/* Landing Page — always mounted */}
      <div className={landingStageClass}>
        <LandingHero
          brandBadge="A DASARI ORIGINAL"
          title="HEMA SHREE"
          subtitle="THE SERIES"
          roles={['FULL-STACK DEVELOPER', 'AI / ML', 'JAVA']}
          onNavigateHome={handleNavigateHome}
          isActive={showLanding}
        />
      </div>

      {/* Main Portfolio — always mounted */}
      <div className={portfolioStageClass}>
        <SplashCursor />
        <AtmosphericParticles />
        <DemogorgonPet activeSection={activeSection} active={isHomeActive} />
        <Navbar
          activeSection={activeSection}
          onGoToLanding={() => {
            clearTimeout(transitionTimerRef.current)
            setIsTransitioningToHome(false)
            setShowLanding(true)
            window.location.hash = '#landing'
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
        />
        <main>
          <Home onSpotMove={handleSpotMove} />
          <About />
          <Records items={items} />
          <Projects projects={projects} />
          <Skills items={items} />
          <Certificates certificates={certificates} items={items} />
          <Connect items={items} />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
