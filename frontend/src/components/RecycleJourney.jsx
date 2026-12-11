import React, { useState } from 'react'
import { Volume2, Square, ChevronRight } from 'lucide-react'
import { getJourney, journeyScript } from '../recycling.js'

// Compact "after the bin" flow: icon + short title per stage; tap one for its detail.
export default function RecycleJourney({ binType, category, lang, acColor, speakingId, onListen, onStop }) {
  const [open, setOpen] = useState(-1)
  const j = getJourney(binType, category, lang)
  if (!j) return null
  const id = `journey:${binType}:${category}:${j.lang}`
  const playing = speakingId === id

  return (
    <section className="card journey" style={{ '--jc': acColor }} lang={j.lang}>
      <header className="journey-head">
        <h3 className="journey-title">{j.title}</h3>
        <button
          className="journey-listen"
          onClick={() => playing ? onStop() : onListen(journeyScript(j), j.lang === 'ta' ? 'ta-IN' : 'en-IN', id)}
          aria-label={playing ? 'Stop' : j.listenLabel}
        >
          {playing ? <Square size={13} /> : <Volume2 size={14} />}
        </button>
      </header>

      <ol className="flow">
        {j.steps.map((s, i) => (
          <li key={i}>
            <button className={`flow-step${open === i ? ' on' : ''}`} onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}>
              <span className="flow-icon" aria-hidden="true">{s.icon}</span>
              <span className="flow-name">{s.title}</span>
            </button>
            {i < j.steps.length - 1 && <ChevronRight size={14} className="flow-arrow" aria-hidden="true" />}
          </li>
        ))}
      </ol>

      {open >= 0
        ? <p className="flow-detail">{j.steps[open].text}</p>
        : <p className="comp-hint">{j.hint}</p>}
    </section>
  )
}
