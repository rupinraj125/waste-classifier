// ── Shared speech player (Sarvam TTS) ─────────────────────────────────────
// • Splits text into sentence chunks and requests them all at once, so the
//   first sentence starts playing while the rest is still synthesising.
// • Audio is kept as Blob object URLs (not huge base64 data: URLs) in a small
//   LRU cache — replaying "Read aloud" or a voice preview costs no credits.
// • One <audio> element and one cancellation token for the whole app, so two
//   things can never talk over each other and stopped playback never leaks.
import { tts as apiTTS } from './api.js'

const STEP_WORD = {
  'en-IN': 'Step',   'hi-IN': 'चरण',   'ta-IN': 'படி',   'te-IN': 'దశ',
  'kn-IN': 'ಹಂತ',    'ml-IN': 'ഘട്ടം',  'mr-IN': 'पायरी', 'gu-IN': 'પગલું',
  'bn-IN': 'ধাপ',    'pa-IN': 'ਕਦਮ',   'od-IN': 'ପଦକ୍ଷେପ',
}
const DANDA_LANGS = new Set(['hi-IN', 'bn-IN', 'pa-IN', 'od-IN'])
const SENTENCE_END = /[.!?।॥]$/

// Strip things TTS reads badly: markdown, emojis, URLs, brackets, slashes.
export function cleanForSpeech(text) {
  return String(text || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\be\.g\./gi, 'for example').replace(/\bi\.e\./gi, 'that is')
    .replace(/[*_#`>~|]/g, '')
    .replace(/\p{Extended_Pictographic}️?/gu, '')
    .replace(/\s*[()[\]{}]\s*/g, ', ')
    .replace(/\s*\/\s*/g, ' ')
    .replace(/\s+([,.!?।])/g, '$1')
    .replace(/,\s*([.!?।])/g, '$1')
    .replace(/([,.!?।])(\s*[,.])+/g, '$1')
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const endSentence = (s, lang) =>
  SENTENCE_END.test(s) ? s : s + (DANDA_LANGS.has(lang) ? '।' : '.')

// Spoken script for an analysis result. Prefers the LLM's own `speech`
// paragraph (natural transitions, fully in-language); otherwise builds one
// with localised step words instead of English "Step 1:" inside Tamil text.
export function buildScript(ana, cls, lang) {
  if (ana?.speech && String(ana.speech).trim()) return cleanForSpeech(ana.speech)
  const parts = []
  const intro = ana?.image_desc || (lang === 'en-IN' && cls?.class ? `This is a ${cls.class}.` : '')
  if (intro) parts.push(endSentence(cleanForSpeech(intro), lang))
  const word  = STEP_WORD[lang] || STEP_WORD['en-IN']
  const steps = Array.isArray(ana?.steps) ? ana.steps : []
  steps.forEach((s, i) => {
    const body = cleanForSpeech(String(s).replace(/^\s*(step\s*)?\d+\s*[:.)\-]\s*/i, ''))
    if (body) parts.push(endSentence(`${word} ${i + 1}, ${body}`, lang))
  })
  if (ana?.hazard_note) parts.push(endSentence(cleanForSpeech(ana.hazard_note), lang))
  return parts.join(' ')
}

// First chunk is one short sentence (fast first sound); later chunks are
// grouped up to ~450 chars so prosody stays natural across sentences.
export function splitChunks(text) {
  const sentences = cleanForSpeech(text).split(/(?<=[.!?।॥])\s+/).filter(Boolean)
  const chunks = []
  let cur = ''
  for (const s of sentences) {
    const limit = chunks.length === 0 ? 160 : 450
    if (!cur) cur = s
    else if ((cur + ' ' + s).length <= limit) cur += ' ' + s
    else { chunks.push(cur); cur = s }
    if (chunks.length === 0 && cur.length >= 60) { chunks.push(cur); cur = '' }
  }
  if (cur) chunks.push(cur)
  return chunks
}

// ── Blob-URL LRU cache ─────────────────────────────────────────────────────
const CACHE_MAX = 24
const cache = new Map()          // key -> Promise<string | null>
const inUse = new Set()          // keys of the utterance currently playing

function b64ToBlobUrl(b64, mime) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes], { type: mime || 'audio/mpeg' }))
}

function evict() {
  for (const [k, p] of cache) {
    if (cache.size <= CACHE_MAX) break
    if (inUse.has(k)) continue
    cache.delete(k)
    p.then(u => u && URL.revokeObjectURL(u))
  }
}

function getAudio(text, { lang, voice, speed, onRequest }) {
  const key = `${lang}|${voice}|${speed}|${text}`
  if (cache.has(key)) {
    const p = cache.get(key)
    cache.delete(key); cache.set(key, p)     // refresh LRU position
    return { key, promise: p }
  }
  onRequest?.(text.length)
  const p = apiTTS(text, lang, voice, speed)
    .then(r => {
      if (r?.disabled) throw Object.assign(new Error('disabled'), { disabled: true })
      if (!r?.audio) throw new Error(r?.error || 'no audio')
      return b64ToBlobUrl(r.audio, r.mime)
    })
  const safe = p.catch(err => { cache.delete(key); if (err.disabled) throw err; return null })
  cache.set(key, safe)
  evict()
  return { key, promise: safe }
}

// ── Player ─────────────────────────────────────────────────────────────────
let audio = null
let token = 0
let wake  = null                 // resolves the current "wait for end" promise
let state = { speaking: false, id: null }
const listeners = new Set()

const el = () => (audio ||= new Audio())
const setState = (s) => { state = s; listeners.forEach(fn => fn(state)) }

function playUntilEnd(url) {
  return new Promise(resolve => {
    const a = el()
    const done = () => { a.onended = a.onerror = null; wake = null; resolve() }
    wake = done
    a.onended = done
    a.onerror = done
    a.src = url
    a.play().catch(done)
  })
}

export const player = {
  get state() { return state },

  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },

  stop() {
    token++
    inUse.clear()
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load() }
    wake?.()
    if (state.speaking) setState({ speaking: false, id: null })
  },

  // Resolves 'done' | 'stopped' | 'error'.
  async speak(text, { lang = 'en-IN', voice = 'shubh', speed = 1, id = null, onRequest } = {}) {
    this.stop()
    const my = token
    const chunks = splitChunks(text)
    if (!chunks.length) return 'done'
    setState({ speaking: true, id })

    // Fire all requests now; play them in order as they arrive.
    const jobs = chunks.map(c => getAudio(c, { lang, voice, speed, onRequest }))
    jobs.forEach(j => { inUse.add(j.key); j.promise.catch(() => {}) })   // later chunks may never be awaited

    let result = 'done'
    try {
      for (const job of jobs) {
        const url = await job.promise
        if (my !== token) return 'stopped'
        if (url) await playUntilEnd(url)
        if (my !== token) return 'stopped'
      }
    } catch {
      result = 'error'
    }
    if (my === token) { inUse.clear(); setState({ speaking: false, id: null }) }
    return result
  },
}
