import React from 'react'
import { MapPin, Volume2, Square } from 'lucide-react'
import { getJourney, journeyScript } from '../recycling.js'

// "How it's recycled in Tamil Nadu" — the journey after the bin, as a timeline.
export default function RecycleJourney({ binType, category, lang, acColor, speakingId, onListen, onStop }) {
  const j = getJourney(binType, category, lang)
  if (!j) return null
  const id = `journey:${binType}:${category}:${j.lang}`
  const playing = speakingId === id

  return (
    <section className="card journey" style={{ '--jc': acColor }}>
      <header className="journey-head">
        <span className="journey-pin"><MapPin size={14} /></span>
        <h3 className="journey-title" lang={j.lang}>{j.title}</h3>
        <button
          className="journey-listen"
          onClick={() => playing ? onStop() : onListen(journeyScript(j), j.lang === 'ta' ? 'ta-IN' : 'en-IN', id)}
          aria-label={playing ? 'Stop' : j.listenLabel}
        >
          {playing ? <Square size={13} /> : <Volume2 size={14} />}
        </button>
      </header>

      <ol className="journey-steps" lang={j.lang}>
        {j.steps.map((s, i) => (
          <li key={i} className="journey-step">
            <span className="journey-dot" aria-hidden="true">{s.icon}</span>
            <div>
              <div className="journey-step-title">{s.title}</div>
              <div className="journey-step-text">{s.text}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="journey-fact" lang={j.lang}>
        <span className="journey-fact-label">{j.factLabel}</span>
        {j.fact}
      </div>
    </section>
  )
}
