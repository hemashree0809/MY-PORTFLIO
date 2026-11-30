import React from 'react'
import '../styles/Section.css'

/**
 * Reusable Section component with parallax background handling and fallback support.
 */
export const art = (filename) =>
  filename ? `url("${import.meta.env.BASE_URL}images/${filename}")` : 'none'

export default function Section({ id, img, children, footer }) {
  return (
    <section id={id} data-px style={{ '--img': art(img) }}>
      <div className="bg" />
      <div className="wrap">
        {children}
      </div>
      {footer}
    </section>
  )
}
