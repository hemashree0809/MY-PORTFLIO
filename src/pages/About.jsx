import React from 'react'
import Section from '../components/Section'
import { P } from '../data/portfolioData'
import '../styles/About.css'

export default function About() {
  const chapters = [
    {
      num: '01',
      roman: 'CHAPTER I',
      year: '2021 – 2023',
      title: 'The Spark of Curiosity',
      text: 'Where syntax in Python, Java, and C felt like solving an intricate puzzle. Curiosity became my compass to explore real-world software.',
      tag: 'ORIGIN ARCHIVE',
      icon: (
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      )
    },
    {
      num: '02',
      roman: 'CHAPTER II',
      year: '2024 – PRESENT',
      title: 'RIT Chennai & Engineering Roots',
      text: 'Pursuing B.E. in CSE (AI & ML) at RIT (GPA: 8.2/10). Late-night terminal sessions mastering Data Structures, DBMS, and full-stack architectures.',
      tag: 'ACADEMIC LOG',
      icon: (
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      )
    },
    {
      num: '03',
      roman: 'CHAPTER III',
      year: '2025',
      title: 'Internships & Applied AI',
      text: 'Building responsive UIs at RD Infotechnology and training ML classification models in the Shell-Edunet AI showcase.',
      tag: 'FIELD MISSIONS',
      icon: (
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      )
    }
  ]

  return (
    <Section id="story" img="story.jpg">
      {/* Ambient Hawkins Atmosphere: Floating Spores and Alphabet Twinkle Aura */}
      <div className="story-atmosphere-layer" aria-hidden="true">
        <div className="story-alphabet-glow" />
        <div className="story-spores-container">
          <span className="story-spore sp-1" />
          <span className="story-spore sp-2" />
          <span className="story-spore sp-3" />
          <span className="story-spore sp-4" />
          <span className="story-spore sp-5" />
          <span className="story-spore sp-6" />
          <span className="story-spore sp-7" />
        </div>
      </div>

      <div className="editorial-layout-container">
        <div className="editorial-content-deck">
          {/* Section Masthead */}
          <div className="editorial-masthead">
            <div className="hero-series-badge">
              <span className="series-pill">
                <span className="series-pill-dot" />
                HAWKINS CHRONICLE · ISSUE 01
              </span>
              <span className="season-tag">SPECIAL INVESTIGATIVE MEMOIR</span>
            </div>

            <div className="hero-title-group">
              <p className="hero-greeting-tag">THE CHRONICLE</p>
              <h2 className="section-name-heading">THE JOURNEY SO FAR</h2>
              <div className="hero-subtitle-bar">
                <span className="series-line" />
                <span className="series-text">A GIRL WITH BIG DREAMS &amp; A LAPTOP</span>
                <span className="series-line right" />
              </div>
            </div>
          </div>

          {/* Featured and Listed Layout (Adapted from Cards lab 2) */}
          <div className="featured-listed-layout ft">
            {/* Left Side: Big Featured Card */}
            <div className="card-featured big-c">
              <div className="card-ambient-glow" aria-hidden="true" />

              <div className="featured-header">
                <span className="featured-tag">
                  <span className="featured-tag-pulse" />
                  FEATURED MEMOIR
                </span>
                <span className="featured-stamp">HAWKINS ARCHIVE // 2026</span>
              </div>
              <div className="featured-divider" aria-hidden="true" />

              <div className="featured-body">
                <h3 className="featured-heading">From Classroom Fundamentals to Applied AI</h3>
                <p className="featured-synopsis">
                  {P.story}
                </p>

                <blockquote className="featured-pullquote">
                  <span className="featured-quote-mark">“</span>
                  <p className="featured-quote-text">
                    The code written in the quiet hours builds the architectures we inhabit tomorrow.
                  </p>
                  <cite className="featured-quote-author">— HEMA SHREE K · CSE (AI &amp; ML) @ RIT</cite>
                </blockquote>
              </div>

              <div className="featured-divider footer-div" aria-hidden="true" />
              <div className="featured-footer">
                <div className="featured-byline">
                  <span className="featured-byline-dot" />
                  <span>RECORDED: HAWKINS CHRONICLE</span>
                </div>
                <div className="featured-archival-stamp">
                  <span>ENTRY // CONFIDENTIAL</span>
                </div>
              </div>
            </div>

            {/* Right Side: Listed Smaller Cards */}
            <div className="listed-cards-stack fl">
              {chapters.map((chap, idx) => (
                <div key={chap.num} className={`card-listed-row row chap-row-${idx + 1}`}>
                  <div className="listed-thumb th">
                    {chap.icon}
                  </div>
                  <div className="listed-info">
                    <div className="listed-meta-line">
                      <span className="listed-roman">{chap.roman}</span>
                      <span className="listed-sep">·</span>
                      <span className="listed-tag">{chap.tag}</span>
                      <span className="listed-year">{chap.year}</span>
                    </div>
                    <h3 className="listed-title">{chap.title}</h3>
                    <p className="listed-text">{chap.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Master Telemetry HUD Strip */}
          <div className="editorial-telemetry-hud">
            <span className="hud-indicator">
              <span className="hud-live-blip" aria-hidden="true" />
              [ ⚡ CHRONICLE : VERIFIED ENTRY ]
            </span>
            <span className="hud-sep">|</span>
            <span className="hud-status">ARCHIVE : <strong className="hud-accent">UNLOCKED</strong></span>
            <span className="hud-sep">|</span>
            <a href="#records" className="hud-link">[ NEXT SECTION : TIMELINE RECORDS ↓ ]</a>
          </div>
        </div>
      </div>
    </Section>
  )
}
