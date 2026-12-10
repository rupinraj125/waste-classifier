import React from 'react'
import { motion } from 'framer-motion'
import { Volume2 } from 'lucide-react'

const FALLBACK = {
  person:   'That looks like a person, not waste! Point the camera at the item you want to throw away.',
  animal:   'That looks like an animal, not waste. Point the camera at the item you want to throw away.',
  document: 'That looks like a screen or a picture, not a real item. Take a photo of the actual item.',
  scene:    'I can see a whole scene but no single item. Get closer to the one thing you want to throw away.',
  unclear:  'The photo is too dark or blurry to tell. Try again in good light, a little closer.',
  object:   'This doesn’t look like something to throw away. Show me the item you want to dispose of.',
}

// Shown instead of disposal steps when the photo isn't a disposable item
// (a face, a pet, a screenshot, a landscape, a blurry shot…). No points, no history.
export default function NotWasteCard({ cls, onAnalyseAnyway, onListen }) {
  const msg = cls.announce || FALLBACK[cls.subject] || FALLBACK.object
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, borderColor: 'rgba(139,92,246,.35)' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 30, lineHeight: 1 }}>{cls.bin?.emoji || '🙂'}</span>
        <div>
          <div className="eyebrow" style={{ color: '#a78bfa', marginBottom: 4 }}>Not something to bin</div>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--tx)' }}>{msg}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => onListen(msg)} className="btn btn-ghost" style={{ minHeight: 40, fontSize: 13.5, flex: 'none', padding: '0 14px' }}>
          <Volume2 size={16} /> Listen
        </button>
        {['object', 'unclear', 'scene'].includes(cls.subject) && (
          <button onClick={onAnalyseAnyway} style={{ fontSize: 12.5, color: 'var(--tx3)', textDecoration: 'underline' }}>
            It is waste — sort it anyway
          </button>
        )}
      </div>
    </motion.div>
  )
}
