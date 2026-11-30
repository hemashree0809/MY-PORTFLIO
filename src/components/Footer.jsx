import React from 'react'
import { P } from '../data/portfolioData'
import '../styles/Contact.css'

export default function Footer() {
  return (
    <footer>
      © {new Date().getFullYear()} {P.name} · <a href="#/admin">Admin</a>
    </footer>
  )
}

