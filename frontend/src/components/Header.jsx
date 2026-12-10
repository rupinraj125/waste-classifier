import React from 'react'
import { Settings, ChevronDown, Globe } from 'lucide-react'
import { LANGUAGES } from '../constants.js'
import Logo from './Logo.jsx'

export default function Header({ lang, onLangChange, onSettingsOpen, acColor }) {
  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 16px', margin: '0 -0px',
      position: 'sticky', top: 0, zIndex: 40,
      background: 'rgba(9,9,15,.72)',
      backdropFilter: 'blur(16px) saturate(140%)', WebkitBackdropFilter: 'blur(16px) saturate(140%)',
      borderBottom: '1px solid rgba(39,46,72,.5)',
    }}>
      {/* Brand */}
      <a href="/" aria-label="Which Bin? home" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
        <Logo size={36} style={{ filter: 'drop-shadow(0 4px 14px rgba(79,142,247,.35))' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontFamily: 'var(--fh)', fontWeight: 800, fontSize: 19, letterSpacing: '-.03em', lineHeight: 1 }}>
            Which <span style={{
              background: `linear-gradient(90deg, ${acColor}, #16c47f)`,
              WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
            }}>bin?</span>
          </span>
          <span className="desktop-only" style={{ fontSize: 11, color: 'var(--tx3)', fontWeight: 500, lineHeight: 1 }}>
            AI waste sorting · 11 Indian languages
          </span>
        </div>
      </a>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Language */}
        <label style={{
          position: 'relative', display: 'flex', alignItems: 'center', gap: 5,
          background: 'var(--s2)', border: '1.5px solid var(--ln2)',
          borderRadius: 999, padding: '0 12px 0 14px', height: 40, cursor: 'pointer',
        }}>
          <Globe size={12} color="var(--tx3)" />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--tx2)' }}>
            {LANGUAGES.find(l => l.code === lang.code)?.short || 'EN'}
          </span>
          <ChevronDown size={11} color="var(--tx3)" />
          <select
            value={lang.code}
            onChange={e => onLangChange(LANGUAGES.find(l => l.code === e.target.value))}
            aria-label="Language"
            style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', cursor: 'pointer', fontSize: 16 }}
          >
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>

        {/* Settings */}
        <button
          onClick={onSettingsOpen}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'var(--s2)', border: '1.5px solid var(--ln2)',
            display: 'grid', placeItems: 'center',
            transition: 'border-color .2s, background .2s',
          }}
          aria-label="Settings"
        >
          <Settings size={17} color="var(--tx2)" />
        </button>
      </div>
    </header>
  )
}
