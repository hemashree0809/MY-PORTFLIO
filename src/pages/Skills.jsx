import React, { useMemo } from 'react'
import Section from '../components/Section'
import TechIcon from '../components/TechIcon'
import { P } from '../data/portfolioData'
import '../styles/Skills.css'

// Verified completed project associations (excludes unfinished projects)
const SKILL_PROJECT_MAP = {
  'React.js': ['ISMO'],
  'Node.js': ['ISMO', 'TripMate AI'],
  'Express.js': ['ISMO', 'TripMate AI'],
  'PostgreSQL': ['ISMO'],
  'Prisma ORM': ['ISMO'],
  'JWT Authentication': ['ISMO'],
  'REST APIs': ['TripMate AI'],
  'IBM Granite': ['TripMate AI'],
  'Python': ['CSS Parser'],
  'Flutter': ['ToDo App'],
  'Dart': ['ToDo App']
}

const TILE_CONFIG = {
  'Programming Languages': { code: '01', className: 'bento-tile-languages', tier: 'Hands-on' },
  'Frontend Development': { code: '02', className: 'bento-tile-frontend', tier: 'Hands-on' },
  'Backend & APIs': { code: '03', className: 'bento-tile-backend', tier: 'Hands-on' },
  'AI & Machine Learning': { code: '04', className: 'bento-tile-aiml', tier: 'Applied' },
  'Databases & ORM': { code: '05', className: 'bento-tile-db', tier: 'Hands-on' },
  'Developer Tools': { code: '06', className: 'bento-tile-tools', tier: 'Workflow' },
  'Mobile Development': { code: '07', className: 'bento-tile-mobile', tier: 'Project' },
  'Computer Science Fundamentals': { code: '08', className: 'bento-tile-cs', tier: 'Foundational' }
}

export default function Skills({ items = [] }) {
  // Merge local defaults with any skill items added via Supabase / Admin
  const { categories, learningSet, uniqueLearning } = useMemo(() => {
    const map = new Map(P.skills.map(([cat, list]) => [cat, [...list]]))
    const learningList = [...(P.learning || [])]

    const dbSkills = (items || []).filter((i) => i.kind === 'skill')
    dbSkills.forEach((s) => {
      const cat = (s.subtitle || 'Developer Tools').trim()
      const name = (s.title || '').trim()
      if (!name) return
      if (cat.toLowerCase().includes('learning')) {
        if (!learningList.includes(name)) learningList.push(name)
      } else {
        const existing = map.get(cat) || []
        if (!existing.includes(name)) map.set(cat, [...existing, name])
      }
    })

    const allTechnicalSkills = new Set(
      Array.from(map.values()).flat().map((s) => s.toLowerCase())
    )

    // Technologies in both a technical category and Currently Learning get a subtle indicator
    // instead of duplicating them in the Currently Learning panel
    const lSet = new Set(learningList.map((l) => l.toLowerCase()))
    const filteredLearning = learningList.filter(
      (item) => !allTechnicalSkills.has(item.toLowerCase())
    )

    return {
      categories: Array.from(map.entries()),
      learningSet: lSet,
      uniqueLearning: filteredLearning
    }
  }, [items])

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const navigateToProjects = () => {
    const el = document.getElementById('projects')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.location.hash = '#projects'
    }
  }

  const renderSkillCard = (card, isDuplicate = false) => {
    if (card.isLearningPanel) {
      return (
        <div
          key={`${card.id}-${isDuplicate ? 'dup' : 'orig'}`}
          className="bento-card marquee-card bento-tile-learning"
          onMouseMove={handleCardMove}
        >
          <div className="bento-header">
            <span className="bento-badge horizon-badge">ACTIVE RESEARCH</span>
            <span className="bento-tier">Ongoing</span>
          </div>

          <h3 className="bento-title">Currently Learning</h3>

          <div className="bento-chips-cluster">
            {uniqueLearning.map((item) => (
              <span key={item} className="role-chip bento-chip learning-chip">
                <TechIcon name={item} />
                <span>{item}</span>
              </span>
            ))}
          </div>
          <p className="learning-note">
            Also deepening <span className="learning-dot inline-dot" /> React.js &amp; DSA
          </p>
        </div>
      )
    }

    const cfg = TILE_CONFIG[card.category] || { code: '09', tier: 'Added' }

    return (
      <div
        key={`${card.category}-${isDuplicate ? 'dup' : 'orig'}`}
        className="bento-card marquee-card"
        onMouseMove={handleCardMove}
      >
        <div className="bento-header">
          <span className="bento-badge">SPECIMEN {cfg.code}</span>
          <span className="bento-tier">{cfg.tier}</span>
        </div>

        <h3 className="bento-title">{card.category}</h3>

        <div className="bento-chips-cluster">
          {card.skills.map((skill) => {
            const linkedProjects = SKILL_PROJECT_MAP[skill]
            const isLearning = learningSet.has(skill.toLowerCase())

            if (linkedProjects && linkedProjects.length > 0) {
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={navigateToProjects}
                  className="role-chip bento-chip is-project-linked"
                  title={`Used in ${linkedProjects.join(', ')} — click to view Projects`}
                >
                  <TechIcon name={skill} />
                  <span>{skill}</span>
                  {isLearning && <span className="learning-dot" title="Currently learning" />}
                  <span className="chip-proj-tag">{linkedProjects[0]}</span>
                </button>
              )
            }

            return (
              <span
                key={skill}
                className="role-chip bento-chip"
                title={isLearning ? `${skill} (Currently learning)` : skill}
              >
                <TechIcon name={skill} />
                <span>{skill}</span>
                {isLearning && <span className="learning-dot" title="Currently learning" />}
              </span>
            )
          })}
        </div>
      </div>
    )
  }

  // Distribute categories evenly across three opposing marquee columns
  const allCards = [
    ...categories.map(([category, skills]) => ({ id: category, category, skills })),
    { id: 'learning', isLearningPanel: true }
  ]
  const col1 = allCards.filter((_, idx) => idx % 3 === 0)
  const col2 = allCards.filter((_, idx) => idx % 3 === 1)
  const col3 = allCards.filter((_, idx) => idx % 3 === 2)

  return (
    <Section id="skills" img="skills.jpg">
      <div className="skills-layout-container">
        <div className="skills-content-wrap rv">
          {/* Simplified Thematic Label */}
          <div className="hero-series-badge">
            <span className="series-pill">
              <span className="series-pill-dot" />
              HAWKINS LAB · TECHNICAL ARCHIVE
            </span>
          </div>

          {/* Simplified Main Heading */}
          <div className="hero-title-group">
            <h2 className="section-name-heading">TOOLS IN MY TOOLBOX</h2>
          </div>

          {/* 3-Column Opposing Vertical Marquee (Up / Down / Up; pauses on hover) */}
          <div className="skills-marquee-stage">
            <div className="marquee-column marquee-col-up">
              <div className="marquee-track">
                <div className="marquee-group">
                  {col1.map((card) => renderSkillCard(card, false))}
                </div>
                <div className="marquee-group marquee-clone" aria-hidden="true">
                  {col1.map((card) => renderSkillCard(card, true))}
                </div>
              </div>
            </div>

            <div className="marquee-column marquee-col-down">
              <div className="marquee-track">
                <div className="marquee-group">
                  {col2.map((card) => renderSkillCard(card, false))}
                </div>
                <div className="marquee-group marquee-clone" aria-hidden="true">
                  {col2.map((card) => renderSkillCard(card, true))}
                </div>
              </div>
            </div>

            <div className="marquee-column marquee-col-up-slow">
              <div className="marquee-track">
                <div className="marquee-group">
                  {col3.map((card) => renderSkillCard(card, false))}
                </div>
                <div className="marquee-group marquee-clone" aria-hidden="true">
                  {col3.map((card) => renderSkillCard(card, true))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
