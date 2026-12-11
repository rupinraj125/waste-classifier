import React, { useState } from 'react'
import { MapPin, Volume2, Square } from 'lucide-react'
import { getJourney, journeyScript, govScript } from '../recycling.js'

// Tamil Nadu card with two tabs:
//   "What happens to it"  — the item's journey after the bin
//   "Government process"  — the rule, who collects, where it goes, who checks, how to complain
export default function RecycleJourney({ binType, category, lang, acColor, speakingId, onListen, onStop }) {
  const [tab, setTab] = useState('journey')
  const j = getJourney(binType, category, lang)
  if (!j) return null
  const gov = tab === 'gov'
  const id = `journey:${tab}:${binType}:${category}:${j.lang}`
  const playing = speakingId === id
  const rows = gov ? j.gov : j.steps

  return (
    <section className="card journey" style={{ '--jc': acColor }}>
      <header className="journey-head">
        <span className="journey-pin"><MapPin size={14} /></span>
        <h3 className="journey-title" lang={j.lang}>{gov ? j.govTitle : j.title}</h3>
        <button
          className="journey-listen"
          onClick={() => playing ? onStop() : onListen(gov ? govScript(j) : journeyScript(j), j.lang === 'ta' ? 'ta-IN' : 'en-IN', id)}
          aria-label={playing ? 'Stop' : j.listenLabel}
        >
          {playing ? <Square size={13} /> : <Volume2 size={14} />}
        </button>
      </header>

      <div className="journey-tabs" role="tablist" lang={j.lang}>
        {['journey', 'gov'].map((t, i) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''}
            onClick={() => { if (playing) onStop(); setTab(t) }}>
            {j.tabs[i]}
          </button>
        ))}
      </div>

      <ol className={`journey-steps${gov ? ' gov' : ''}`} lang={j.lang}>
        {rows.map((s, i) => (
          <li key={`${tab}${i}`} className="journey-step">
            <span className="journey-dot" aria-hidden="true">{s.icon}</span>
            <div>
              <div className="journey-step-title">{s.title}</div>
              <div className="journey-step-text">{s.text}</div>
            </div>
          </li>
        ))}
      </ol>

      {!gov && (
        <div className="journey-fact" lang={j.lang}>
          <span className="journey-fact-label">{j.factLabel}</span>
          {j.fact}
        </div>
      )}
    </section>
  )
}
