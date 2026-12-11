import React from 'react'
import { Phone } from 'lucide-react'
import { journeyKey } from '../recycling.js'
import { getAuthorities, dayName } from '../authorities.js'

// "Who handles it in Tamil Nadu": local body, Thooimai Mission / CTCL and TNPCB,
// each with its official logo and its role for this type of item.
export default function Authorities({ binType, category, lang, city }) {
  if (!binType || binType === 'none') return null
  const a = getAuthorities(journeyKey(binType, category), lang)
  const L = a.labels
  const local = city?.state === 'Tamil Nadu' ? city : null   // this card is about Tamil Nadu bodies

  return (
    <section className="card auth" lang={a.lang}>
      <h3 className="auth-title">{L.title}</h3>
      <ul className="auth-list">
        {a.rows.map(r => (
          <li key={r.id} className="auth-row">
            <div className={`auth-logo${r.wide ? ' wide' : ''}`}>
              {r.logo
                ? <img src={r.logo} alt={`${r.full} logo`} loading="lazy" />
                : <span aria-hidden="true">🏛️</span>}
            </div>
            <div className="auth-body">
              <div className="auth-name">
                {r.id === 'local' && local ? `${local.authority} · ${local.name}` : r.name}
              </div>
              <div className="auth-text">{r.text}</div>
              {r.id === 'local' && local && (
                <div className="auth-days">
                  <span>🔵 {L.dry}: {dayName(local.dryDay, lang)}</span>
                  <span>🟢 {L.wet}: {dayName(local.wetDay, lang)}</span>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="auth-foot">
        <span>{L.complain}</span>
        {local?.hotline
          ? <a href={`tel:${local.hotline}`}><Phone size={12} /> {L.call} {local.hotline}</a>
          : <span className="auth-foot-text">{L.app}</span>}
      </div>
    </section>
  )
}
