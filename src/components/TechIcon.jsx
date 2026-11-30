import React from 'react'

/**
 * Lightweight 14x14 inline SVG technology & CS concept icons.
 * Uses clean recognizable silhouettes styled to complement the dark crimson theme.
 */
export default function TechIcon({ name }) {
  const key = (name || '').toLowerCase()

  const svgProps = {
    width: 13,
    height: 13,
    viewBox: '0 0 24 24',
    className: 'tech-svg-icon',
    'aria-hidden': 'true'
  }

  // Python
  if (key === 'python') {
    return (
      <svg {...svgProps} fill="currentColor">
        <path d="M11.9 2C7.4 2 7.7 4 7.7 4v2.1h4.3v.6H6S3 6.3 3 10.8s2.6 4.3 2.6 4.3h1.6v-2.1s-.1-2.6 2.5-2.6h4.4s2.4 0 2.4-2.3V4.4S16.9 2 11.9 2zm-2.4 1.4a.8.8 0 110 1.6.8.8 0 010-1.6zM12.1 22c4.5 0 4.2-2 4.2-2v-2.1H12v-.6h6s3 .4 3-4.1-2.6-4.3-2.6-4.3h-1.6v2.1s.1 2.6-2.5 2.6H9.9s-2.4 0-2.4 2.3v3.7S7.1 22 12.1 22zm2.4-1.4a.8.8 0 110-1.6.8.8 0 010 1.6z" />
      </svg>
    )
  }

  // Java
  if (key === 'java') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 8h1a3 3 0 0 1 0 6h-1" />
        <path d="M5 8h12v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z" />
        <path d="M8 3c0 1.5 1.5 1.5 1.5 3" />
        <path d="M12 2c0 1.5 1.5 1.5 1.5 3" />
      </svg>
    )
  }

  // C
  if (key === 'c') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M17 7.5A6.5 6.5 0 1 0 17 16.5" />
      </svg>
    )
  }

  // JavaScript
  if (key === 'javascript') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M10 11v4.5a1.5 1.5 0 0 1-3 0" />
        <path d="M17 12c0-.9-.7-1.4-1.6-1.4s-1.5.5-1.5 1.3c0 1.8 3.2 1.1 3.2 3 0 .9-.7 1.5-1.7 1.5s-1.6-.5-1.8-1.2" />
      </svg>
    )
  }

  // SQL / DBMS
  if (key === 'sql' || key.includes('database management')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
        <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" />
        <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
      </svg>
    )
  }

  // HTML5
  if (key === 'html5') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3z" />
        <path d="M8.5 8h7l-.4 3.5H9.2l.3 3 2.5.8 2.5-.8.2-1.8" />
      </svg>
    )
  }

  // CSS3
  if (key === 'css3') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3z" />
        <path d="M8.5 8h7l-.8 3.5h-4.5l4.2.5-.5 3.2-2.9.9-2.8-.9" />
      </svg>
    )
  }

  // React.js
  if (key.includes('react')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    )
  }

  // Responsive Web Design
  if (key.includes('responsive')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="15" height="11" rx="2" />
        <path d="M6 19h7" />
        <rect x="16" y="9" width="6" height="11" rx="1.5" />
      </svg>
    )
  }

  // Node.js
  if (key.includes('node')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 20.5 7 20.5 17 12 22 3.5 17 3.5 7 12 2" />
        <path d="M9 15V9l6 6V9" />
      </svg>
    )
  }

  // Express.js
  if (key.includes('express')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 8h7M4 12h6M4 16h7" />
        <path d="M14 9l6 7M20 9l-6 7" />
      </svg>
    )
  }

  // Flask
  if (key === 'flask') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 3h6M10 3v5.5L5.5 17A2.5 2.5 0 0 0 7.7 20.5h8.6A2.5 2.5 0 0 0 18.5 17L14 8.5V3" />
        <path d="M7.5 14.5h9" />
      </svg>
    )
  }

  // REST APIs
  if (key.includes('rest') || key.includes('api')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="6" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
        <path d="M8.3 10.9l7.4-3.8M8.3 13.1l7.4 3.8" />
      </svg>
    )
  }

  // JWT Authentication
  if (key.includes('jwt')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <circle cx="12" cy="15" r="1.2" fill="currentColor" />
      </svg>
    )
  }

  // PostgreSQL
  if (key.includes('postgres')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 10c0-3.8 2.6-6.5 6-6.5s6 2.7 6 6.5c0 3.2-1.8 5.2-3 6.2V20l-3-1.5L9 20v-3.8C7.8 15.2 6 13.2 6 10z" />
        <circle cx="10" cy="9.5" r=".8" fill="currentColor" />
        <circle cx="14" cy="9.5" r=".8" fill="currentColor" />
      </svg>
    )
  }

  // SQLite
  if (key.includes('sqlite')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="3" width="16" height="18" rx="2.5" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    )
  }

  // Supabase
  if (key.includes('supabase')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />
      </svg>
    )
  }

  // Prisma ORM
  if (key.includes('prisma')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2.5 4 17.5 11.5 21.5 20 17 12 2.5" />
        <line x1="12" y1="2.5" x2="11.5" y2="21.5" />
      </svg>
    )
  }

  // NumPy
  if (key.includes('numpy')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 20 6.5 20 17.5 12 22 4 17.5 4 6.5 12 2" />
        <path d="M12 22V12M20 6.5L12 12M4 6.5L12 12" />
      </svg>
    )
  }

  // Pandas
  if (key.includes('pandas')) {
    return (
      <svg {...svgProps} fill="currentColor">
        <rect x="5" y="3" width="2.8" height="7" rx="1" />
        <rect x="5" y="12" width="2.8" height="9" rx="1" />
        <rect x="10.6" y="7" width="2.8" height="10" rx="1" />
        <rect x="16.2" y="3" width="2.8" height="9" rx="1" />
        <rect x="16.2" y="14" width="2.8" height="7" rx="1" />
      </svg>
    )
  }

  // Scikit-learn
  if (key.includes('scikit')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="14" r="5" />
        <circle cx="15" cy="9" r="5" />
      </svg>
    )
  }

  // Machine Learning / IBM Granite
  if (key.includes('machine learning') || key.includes('granite')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="5" cy="7" r="2" />
        <circle cx="5" cy="17" r="2" />
        <circle cx="12" cy="12" r="2.2" />
        <circle cx="19" cy="7" r="2" />
        <circle cx="19" cy="17" r="2" />
        <path d="M6.8 8l3.4 2.8M6.8 16l3.4-2.8M13.8 10.8L17.2 8M13.8 13.2L17.2 16" />
      </svg>
    )
  }

  // Flutter
  if (key.includes('flutter')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 3L5 12l3 3L20 3h-6z" />
        <path d="M14 13l-4 4 4 4h6l-4-4 4-4h-6z" />
      </svg>
    )
  }

  // Dart
  if (key === 'dart') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="4 9 9 4 19 8 20 18 15 20 5 15 4 9" />
        <path d="M9 4l11 14" />
      </svg>
    )
  }

  // Git
  if (key === 'git') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="17" cy="12" r="2" />
        <path d="M6 8v8M8 6.5c4 0 5 3.5 7 4.8" />
      </svg>
    )
  }

  // GitHub
  if (key === 'github') {
    return (
      <svg {...svgProps} fill="currentColor">
        <path d="M12 1.5A10.5 10.5 0 0 0 8.7 22c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.4-3.5-1.4-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.6 1.1 1.6 1.1 1 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.3.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.5.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z" />
      </svg>
    )
  }

  // VS Code
  if (key.includes('vs code')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 3l4 2v14l-4 2-9-8-4 3-2-1.5 5-4.5-5-4.5L4 4l4 3 9-4z" />
      </svg>
    )
  }

  // Postman
  if (key.includes('postman')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.5l-5 5M14.5 9.5h-3M14.5 9.5v3" />
      </svg>
    )
  }

  // Data Structures & Algorithms
  if (key.includes('data structures') || key === 'dsa') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="5" r="2.2" />
        <circle cx="6.5" cy="17.5" r="2.2" />
        <circle cx="17.5" cy="17.5" r="2.2" />
        <path d="M10.8 7l-3.2 8.4M13.2 7l3.2 8.4" />
      </svg>
    )
  }

  // Object-Oriented Programming
  if (key.includes('object-oriented') || key === 'oop') {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="8" height="8" rx="1.5" />
        <rect x="13" y="12" width="8" height="8" rx="1.5" />
        <path d="M11 8h4v4" />
      </svg>
    )
  }

  // Operating Systems
  if (key.includes('operating systems')) {
    return (
      <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      </svg>
    )
  }

  // Full-Stack Development / Fallback
  return (
    <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 3 3 8 12 13 21 8 12 3" />
      <polyline points="3 12.5 12 17.5 21 12.5" />
      <polyline points="3 17 12 22 21 17" />
    </svg>
  )
}
