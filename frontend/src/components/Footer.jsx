import React from 'react'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer style={{ padding: '28px 16px 16px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 16, textAlign: 'left' }}>
        <Logo size={34} />
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--tx)' }}>
            Made by <span style={{ background: 'var(--brand)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 700 }}>Rupin Raj</span>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--tx3)' }}>
            Codathon 2026 · Class 9 – A · Immanuel MHSS
          </div>
        </div>
      </div>
      <p style={{ fontSize: 11, color: 'var(--tx3)', lineHeight: 1.7, maxWidth: '52ch' }}>
        Vision &amp; chat by Groq · fallback chat by Gemini · offline model: EfficientNetV2 (ONNX) · voice by Sarvam AI.<br />
        A guide, not a rulebook — always follow local rules for hazardous waste.
      </p>
    </footer>
  )
}
