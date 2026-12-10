import React from 'react'
import Logo from './Logo.jsx'

// Compact credit line — sits at the end of the results column, so it never forces a page scroll.
export default function Footer() {
  return (
    <footer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '6px 0 2px', textAlign: 'center' }}>
      <Logo size={18} />
      <span style={{ fontSize: 11.5, color: 'var(--tx3)' }}>
        Made by <b style={{ color: 'var(--tx2)', fontWeight: 600 }}>Rupin Raj</b> · Codathon 2026<span className="desktop-only"> · Class 9 – A, Immanuel MHSS</span>
      </span>
    </footer>
  )
}
