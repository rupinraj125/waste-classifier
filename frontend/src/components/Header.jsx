import React from 'react'
import { Settings } from 'lucide-react'
import LanguagePicker from './LanguagePicker.jsx'
import Logo from './Logo.jsx'

export default function Header({ lang, onLangChange, onSettingsOpen }) {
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
      <a href="/" aria-label="Which Bin? home" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit', minWidth: 0 }}>
        <Logo size={36} style={{ flex: 'none', filter: 'drop-shadow(0 4px 14px rgba(79,142,247,.35))' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="wordmark">Which <span className="wordmark-accent">bin?</span></span>
          <span className="desktop-only" style={{ fontSize: 11, color: 'var(--tx3)', fontWeight: 500, lineHeight: 1 }}>
            AI waste sorting · 11 Indian languages
          </span>
        </div>
      </a>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
        <LanguagePicker lang={lang} onChange={onLangChange} />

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
