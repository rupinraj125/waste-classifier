import React from 'react'
import { motion } from 'framer-motion'
import { Camera, Sparkles, Volume2, Languages } from 'lucide-react'
import { BIN_INFO, LANGUAGES } from '../constants.js'

const STEPS = [
  { Icon: Camera,   title: 'Snap',   text: 'Take a photo or drop one in.' },
  { Icon: Sparkles, title: 'Sort',   text: 'AI names the item and its bin.' },
  { Icon: Volume2,  title: 'Listen', text: 'Hear the steps in your language.' },
]

const BINS = [
  { key: 'recycle',   name: 'Dry · Recycle',   eg: 'Bottles, cans, paper, cardboard' },
  { key: 'compost',   name: 'Wet · Compost',   eg: 'Food scraps, peels, garden waste' },
  { key: 'hazardous', name: 'Hazardous',       eg: 'Batteries, e-waste, chemicals' },
  { key: 'landfill',  name: 'General',         eg: 'Soiled, mixed, non-recyclables' },
]

const fade = (i) => ({
  initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 * i, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
})

export default function HowItWorks() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Hero copy — desktop only, the mobile drop zone already says this */}
      <motion.div {...fade(0)} className="desktop-only" style={{ padding: '6px 2px 4px' }}>
        <h1 className="hero-title" style={{ fontFamily: 'var(--fh)', fontWeight: 800, fontSize: 40, lineHeight: 1.05, letterSpacing: '-.035em' }}>
          Not sure which bin?<br />
          <span style={{ background: 'var(--brand)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            Just show it.
          </span>
        </h1>
        <p className="hero-copy" style={{ color: 'var(--tx2)', fontSize: 15, marginTop: 12, maxWidth: '52ch', lineHeight: 1.65 }}>
          Point your camera at any piece of waste. Which Bin? identifies it, tells you the right bin,
          walks you through disposing of it properly, and reads it out loud in your language.
        </p>
      </motion.div>

      {/* 3 steps */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
        {STEPS.map(({ Icon, title, text }, i) => (
          <motion.div key={title} {...fade(i + 1)} className="card lift" style={{ padding: '12px 11px', borderRadius: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, display: 'grid', placeItems: 'center', background: 'var(--brand)', flexShrink: 0 }}>
                <Icon size={14} color="#fff" />
              </span>
              <span style={{ fontFamily: 'var(--fh)', fontWeight: 700, fontSize: 14 }}>{title}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--tx2)', lineHeight: 1.45 }}>{text}</div>
          </motion.div>
        ))}
      </div>

      {/* Bin guide */}
      <motion.div {...fade(4)} className="card desktop-only" style={{ padding: 14 }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>The four bins</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
          {BINS.map(b => {
            const info = BIN_INFO[b.key]
            return (
              <div key={b.key} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 10px', borderRadius: 12, background: info.soft, border: `1px solid ${info.color}33` }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: info.color, boxShadow: `0 0 10px ${info.color}`, marginTop: 5, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--tx)' }}>{b.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--tx2)', lineHeight: 1.4 }}>{b.eg}</div>
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Languages */}
      <motion.div {...fade(5)} className="card desktop-only" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Languages size={14} color="var(--brand-b)" />
          <span className="eyebrow">Speaks {LANGUAGES.length} Indian languages</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {LANGUAGES.map(l => (
            <span key={l.code} style={{ fontSize: 12.5, padding: '4px 10px', borderRadius: 999, background: 'var(--s3)', border: '1px solid var(--ln2)', color: 'var(--tx2)' }}>
              {l.label}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
