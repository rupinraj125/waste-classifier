import React, { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Volume2, RotateCcw, MessageCircle } from 'lucide-react'
import { PROV_LABEL } from '../constants.js'
import Dots from './Dots.jsx'

// Used only if the analysis didn't return its own follow-up questions
const STARTERS = {
  'en-IN': ['How do I clean it?', 'Can it be reused?', 'Where do I drop it off?'],
  'ta-IN': ['இதை எப்படி சுத்தம் செய்வது?', 'மீண்டும் பயன்படுத்தலாமா?', 'எங்கே கொடுப்பது?'],
  'hi-IN': ['इसे कैसे साफ़ करें?', 'क्या इसे दोबारा इस्तेमाल कर सकते हैं?', 'इसे कहाँ दें?'],
}
const PLACEHOLDER = {
  'en-IN': 'Ask anything about this item…',
  'ta-IN': 'இந்தப் பொருள் பற்றி கேளுங்கள்…',
  'hi-IN': 'इस चीज़ के बारे में पूछें…',
}

function Chips({ items, onPick, disabled }) {
  if (!items?.length) return null
  return (
    <div className="chat-chips">
      {items.map(q => (
        <button key={q} className="chat-chip" onClick={() => onPick(q)} disabled={disabled}>{q}</button>
      ))}
    </div>
  )
}

function Bubble({ msg, onListen, onRetry }) {
  const me = msg.role === 'user'
  return (
    <motion.div initial={{ opacity: 0, y: 8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`chat-msg ${me ? 'me' : 'bot'}`}>
      <div className={`chat-bubble${msg.failed ? ' failed' : ''}`}>{msg.content}</div>
      {!me && (
        <div className="chat-meta">
          {msg.failed ? (
            <button onClick={() => onRetry(msg.retry)} className="chat-act"><RotateCcw size={12} /> Try again</button>
          ) : (
            <button onClick={() => onListen(msg.content)} className="chat-act"><Volume2 size={12} /> Listen</button>
          )}
          {msg.provider && PROV_LABEL[msg.provider] && <span className="chat-prov">{PROV_LABEL[msg.provider]}</span>}
        </div>
      )}
    </motion.div>
  )
}

// Follow-up chat about the scanned item. Answers know the steps already shown,
// arrive in the chosen language, are read aloud, and suggest what to ask next.
export default function ChatCard({ history, loading, starters, lang = 'en-IN', onSend, onListen }) {
  const [input, setInput] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    if (history.length || loading) endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [history.length, loading])

  const send = (text, opts) => {
    const t = String(text || '').trim()
    if (!t || loading) return
    setInput('')
    onSend(t, opts)
  }

  const last    = history[history.length - 1]
  const asked   = new Set(history.filter(m => m.role === 'user').map(m => m.content))
  const opening = (starters?.length ? starters : STARTERS[lang] || STARTERS['en-IN']).filter(q => !asked.has(q))
  const chips = history.length === 0
    ? opening
    : (!loading && last?.role === 'assistant' && !last.failed ? (last.next?.length ? last.next : opening) : null)

  return (
    <div className="chat card">
      <div className="chat-head">
        <MessageCircle size={14} color="var(--ac)" />
        <span>Ask a follow-up</span>
        <span className="chat-head-hint">answers in your language</span>
      </div>

      {(history.length > 0 || loading) && (
        <div className="chat-thread">
          <AnimatePresence initial={false}>
            {history.map((m, i) => (
              <Bubble key={i} msg={m} onListen={onListen} onRetry={(t) => send(t, { retry: true })} />
            ))}
          </AnimatePresence>
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="chat-msg bot">
              <div className="chat-bubble"><Dots /></div>
            </motion.div>
          )}
        </div>
      )}

      <Chips items={chips} onPick={(q) => send(q)} disabled={loading} />
      <div ref={endRef} />

      <form className="chat-composer" onSubmit={(e) => { e.preventDefault(); send(input) }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          enterKeyHint="send"
          maxLength={300}
          aria-label="Ask a follow-up question"
          placeholder={PLACEHOLDER[lang] || PLACEHOLDER['en-IN']}
          autoComplete="off"
        />
        <button type="submit" disabled={!input.trim() || loading} aria-label="Send">
          <Send size={17} />
        </button>
      </form>
    </div>
  )
}
