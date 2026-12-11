import React from 'react'
import { motion } from 'framer-motion'
import { Volume2, Square, Eye, AlertTriangle, Lightbulb } from 'lucide-react'
import { BIN_INFO, PROV_LABEL } from '../constants.js'
import RecyclabilityScore from './RecyclabilityScore.jsx'
import DidYouKnow         from './DidYouKnow.jsx'
import CityCard           from './CityCard.jsx'
import RecycleJourney     from './RecycleJourney.jsx'
import Composition        from './Composition.jsx'

const haptic = (pattern) => { try { navigator.vibrate?.(pattern) } catch {} }

export default function AnalysisCard({ ana, cls, speaking, speakingId, onReadAloud, onStop, onSpeak, city, lang, chat }) {
  if (!ana || !cls) return null

  const binInfo     = BIN_INFO[cls.bin?.type] || BIN_INFO.landfill
  const steps       = Array.isArray(ana.steps) ? ana.steps : []
  const isWaste     = ana.is_waste !== false
  const category    = cls.category || cls.class

  const chipStyle = {
    display: 'inline-flex', alignItems: 'center', gap: 5,
    borderRadius: 999, padding: '4px 11px', fontSize: 12, fontWeight: 700, flexShrink: 0,
    ...(isWaste
      ? cls.bin?.type === 'compost'
        ? { background: 'rgba(217,119,6,.12)', color: '#fcd34d', border: '1px solid rgba(217,119,6,.25)' }
        : cls.bin?.type === 'hazardous'
        ? { background: 'rgba(239,68,68,.12)', color: '#fca5a5', border: '1px solid rgba(239,68,68,.25)' }
        : { background: 'rgba(79,142,247,.12)', color: '#93c5fd', border: '1px solid rgba(79,142,247,.25)' }
      : { background: 'rgba(34,197,94,.1)', color: '#86efac', border: '1px solid rgba(34,197,94,.22)' })
  }

  const container = {
    hidden: { opacity: 0, y: 20 },
    show:   { opacity: 1, y: 0, transition: { staggerChildren: .06 } },
  }
  const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="ana-grid">
      {/* ── Left: verdict + steps, then the follow-up chat ───── */}
      <div className="ana-col">
      <motion.div variants={item} className="ana-main"
        style={{ background: 'var(--s1)', border: '1px solid var(--ln)', borderRadius: 20, overflow: 'hidden' }}
      >
        {/* Provider row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderBottom: '1px solid var(--ln)', background: 'var(--s2)' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: binInfo.color, boxShadow: `0 0 8px ${binInfo.glow}`, flexShrink: 0 }} />
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.07em', color: 'var(--tx3)' }}>Identified by</span>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: binInfo.color, marginLeft: 'auto' }}>
            {PROV_LABEL[ana.provider] || ana.provider || 'Groq'}
          </span>
        </div>

        {/* About this item */}
        <div style={{ padding: '14px 14px 0', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, flexShrink: 0, background: `${binInfo.color}1a`, border: `1px solid ${binInfo.color}44`, display: 'grid', placeItems: 'center', marginTop: 1 }}>
            <Eye size={15} color={binInfo.color} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.07em', color: 'var(--tx3)', marginBottom: 3 }}>About this item</div>
            <div style={{ fontSize: 13.5, color: 'var(--tx)', lineHeight: 1.55 }}>{ana.image_desc || `${cls.class} item`}</div>
          </div>
        </div>

        {/* Verdict */}
        <div style={{ padding: '11px 14px 0', display: 'flex', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
          <div style={chipStyle}>{isWaste ? `${binInfo.emoji} ${binInfo.label}` : '✓ Not waste'}</div>
          <div style={{ fontSize: 13, color: 'var(--tx2)', lineHeight: 1.5, flex: '1 1 100%' }}>{ana.waste_verdict}</div>
        </div>

        {/* Steps */}
        <div style={{ padding: '14px 14px 6px' }}>
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--tx3)' }}>What to do with it</span>
        </div>
        <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', gap: 9 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%', flexShrink: 0, marginTop: 2,
                background: `linear-gradient(135deg, ${binInfo.color}, ${binInfo.color}bb)`,
                color: '#fff', fontSize: 11, fontWeight: 800,
                display: 'grid', placeItems: 'center',
                boxShadow: `0 2px 8px ${binInfo.glow}`,
              }}>{i + 1}</div>
              <div style={{ fontSize: 13.5, color: 'var(--tx)', lineHeight: 1.6, paddingTop: 1 }}>
                {String(s).replace(/^step\s*\d+[:.)\-\s]*/i, '')}
              </div>
            </div>
          ))}
        </div>

        {/* Hazard */}
        {ana.hazard_note && (
          <div style={{ margin: '12px 14px 0', padding: '10px 12px', borderRadius: 12, background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.22)', display: 'flex', gap: 9, alignItems: 'flex-start' }}>
            <AlertTriangle size={16} color="#fca5a5" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13, color: '#fca5a5', lineHeight: 1.5 }}>{ana.hazard_note}</div>
          </div>
        )}

        {/* Quick tip */}
        {ana.quick_tip && (
          <div style={{ margin: '9px 14px 0', padding: '10px 12px', borderRadius: 12, background: `${binInfo.color}1a`, border: `1px solid ${binInfo.color}44`, display: 'flex', gap: 9, alignItems: 'flex-start' }}>
            <Lightbulb size={15} color={binInfo.color} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13, color: 'var(--tx2)', lineHeight: 1.5 }}>{ana.quick_tip}</div>
          </div>
        )}

        {/* Read aloud button (phones: it lives in the bottom bar instead) */}
        <div className="desktop-only" style={{ padding: '14px 14px 14px', display: 'flex', gap: 8 }}>
          {!speaking ? (
            <button
              onClick={() => { haptic(10); onReadAloud() }}
              disabled={steps.length === 0}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                background: 'var(--s3)', border: '1.5px solid var(--ln2)', borderRadius: 12,
                padding: '11px 14px', fontSize: 13.5, fontWeight: 600, color: binInfo.color,
                opacity: steps.length === 0 ? .38 : 1, cursor: steps.length === 0 ? 'default' : 'pointer',
              }}
            >
              <Volume2 size={15} /> Read steps aloud
            </button>
          ) : (
            <button
              onClick={() => { haptic([10, 50, 10]); onStop() }}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)',
                borderRadius: 12, padding: '11px 14px', fontSize: 13.5, fontWeight: 600, color: '#fca5a5',
              }}
            >
              <Square size={15} /> Stop reading
            </button>
          )}
        </div>
        <div className="mobile-only" style={{ height: 14 }} />
      </motion.div>
      {chat && <motion.div variants={item}>{chat}</motion.div>}
      </div>

      {/* ── Side: what happens next + facts ──────────────────── */}
      <div className="ana-side">
      {isWaste && (
        <motion.div variants={item}>
          <RecycleJourney binType={cls.bin?.type} category={category} lang={lang} acColor={binInfo.color}
            speakingId={speakingId} onListen={onSpeak} onStop={onStop} />
        </motion.div>
      )}

      {/* ── Recyclability score ─────────────────────────────── */}
      <motion.div variants={item}>
        <RecyclabilityScore category={category} acColor={binInfo.color} />
      </motion.div>

      {/* ── Waste composition ───────────────────────────────── */}
      <motion.div variants={item}>
        <Composition category={category} lang={lang} />
      </motion.div>

      {/* ── City collection info ─────────────────────────────── */}
      {city && city.id !== 'other' && (
        <motion.div variants={item}>
          <CityCard city={city} acColor={binInfo.color} />
        </motion.div>
      )}

      {/* ── Did you know ─────────────────────────────────────── */}
      <motion.div variants={item}>
        <DidYouKnow category={category} acColor={binInfo.color} />
      </motion.div>
      </div>
    </motion.div>
  )
}
