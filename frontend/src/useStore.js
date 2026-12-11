import { useState, useCallback, useEffect } from 'react'
import { VOICES, LANGUAGES, TTS_SPEEDS, CITIES } from './constants.js'
import { player } from './speech.js'

// Downscale to a 64px JPEG thumbnail. Waits for the image to decode first —
// drawing synchronously after setting src produced blank thumbnails.
function makeThumb(dataUrl) {
  return new Promise(resolve => {
    if (!dataUrl) return resolve(null)
    const img = new Image()
    img.onload = () => {
      try {
        const s  = Math.min(1, 64 / Math.max(img.naturalWidth, img.naturalHeight))
        const cv = document.createElement('canvas')
        cv.width  = Math.max(1, Math.round(img.naturalWidth  * s))
        cv.height = Math.max(1, Math.round(img.naturalHeight * s))
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height)
        resolve(cv.toDataURL('image/jpeg', 0.6))
      } catch { resolve(null) }
    }
    img.onerror = () => resolve(null)
    img.src = dataUrl
  })
}

// Current photo + result survive a reload (e.g. a phone discarding the tab in the
// background). sessionStorage = this tab only, cleared when it's closed.
const SESSION_KEY = 'wb-session'
const loadSession = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
    if (!v || typeof v.img64 !== 'string' || !v.img64.startsWith('data:image/') || v.img64.length < 1000) return null
    // A finished result comes back as-is; anything mid-flight comes back as "photo ready"
    return v.phase === 'result' && v.clsData ? v : { img64: v.img64, phase: 'loaded' }
  } catch { return null }
}
const saveSession = (v) => {
  try {
    if (!v) sessionStorage.removeItem(SESSION_KEY)
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(v))
  } catch { /* storage full — not critical */ }
}

const ZERO = { classifyCalls: 0, chatCalls: 0, ttsCalls: 0, totalChars: 0 }
const todayKey = () => new Date().toISOString().slice(0, 10)
const rollDay = (u) => (u.day === todayKey() ? u : { day: todayKey(), today: { ...ZERO }, total: u.total })
const loadUsage = () => {
  try {
    const u = JSON.parse(localStorage.getItem('apiUsage') || 'null')
    if (u?.total && u?.today) return rollDay({ day: u.day, today: { ...ZERO, ...u.today }, total: { ...ZERO, ...u.total } })
  } catch {}
  return { day: todayKey(), today: { ...ZERO }, total: { ...ZERO } }
}

// A history entry is only kept if it has a real label and a real thumbnail
const validScan = (e) => e && typeof e.label === 'string' && e.label.trim() &&
  !/^(null|none|undefined|unknown item)$/i.test(e.label.trim()) &&
  typeof e.img64 === 'string' && e.img64.startsWith('data:image/') && e.img64.length > 200

const LS = {
  get: (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def } catch { return def } },
  set: (k, v)  => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
}

export function useStore() {
  // image + result (restored after a reload)
  const [restored]            = useState(loadSession)
  const [img64, setImg64]     = useState(restored?.img64 ?? null)
  const [clsData, setClsData] = useState(restored?.clsData ?? null)
  const [anaData, setAnaData] = useState(restored?.anaData ?? null)
  const [history, setHistory] = useState(restored?.history ?? [])
  const [phase, setPhase]     = useState(restored?.phase ?? 'idle')
  const [error, setError]     = useState('')

  // persistent settings
  const [voice, setVoiceRaw]    = useState(() => VOICES.find(v => v.id === LS.get('voice', 'shubh')) || VOICES[0])
  const [lang, setLangRaw]      = useState(() => LANGUAGES.find(l => l.code === LS.get('lang', 'en-IN')) || LANGUAGES[0])
  const [ttsSpeed, setSpeedRaw] = useState(() => TTS_SPEEDS.find(s => s.id === LS.get('ttsSpeed', 'normal')) || TTS_SPEEDS[1])
  const [city, setCityRaw]      = useState(() => CITIES.find(c => c.id === LS.get('city', 'other')) || CITIES[CITIES.length - 1])

  const setVoice = useCallback((v) => { setVoiceRaw(v); LS.set('voice', v.id) }, [])
  const setLang  = useCallback((l) => { setLangRaw(l);  LS.set('lang',  l.code) }, [])
  const setSpeed = useCallback((s) => { setSpeedRaw(s); LS.set('ttsSpeed', s.id) }, [])
  const setCity  = useCallback((c) => { setCityRaw(c);  LS.set('city',  c.id) }, [])

  // settings drawer
  const [settingsOpen, setSettingsOpen] = useState(false)

  // TTS — state mirrors the shared player (see speech.js)
  const [speaking, setSpeaking]     = useState(player.state.speaking)
  const [speakingId, setSpeakingId] = useState(player.state.id)
  useEffect(() => player.subscribe(s => { setSpeaking(s.speaking); setSpeakingId(s.id) }), [])

  useEffect(() => {
    if (!img64) return saveSession(null)
    saveSession(phase === 'result'
      ? { img64, clsData, anaData, history, phase }
      : { img64, phase: 'loaded' })
  }, [img64, clsData, anaData, history, phase])

  // scan history (localStorage, max 20) — drop broken/empty entries from older versions
  const [scanLog, setScanLog] = useState(() => {
    const all = LS.get('scanLog', [])
    const ok = Array.isArray(all) ? all.filter(validScan) : []
    if (!Array.isArray(all) || ok.length !== all.length) LS.set('scanLog', ok)
    return ok
  })

  const addScan = useCallback(async (entry) => {
    const thumb = await makeThumb(entry.img64)
    const item = { ...entry, img64: thumb }
    if (!validScan(item)) return                 // never store empty/"null" scans
    setScanLog(prev => {
      const updated = [item, ...prev.filter(p => p.ts !== item.ts)].slice(0, 20)
      LS.set('scanLog', updated)
      return updated
    })
  }, [])

  const clearLog = useCallback(() => {
    setScanLog([])
    LS.set('scanLog', [])
  }, [])

  // streak & points
  const [points, setPoints]   = useState(() => LS.get('points', 0))
  const [streak, setStreak]   = useState(() => LS.get('streak', 0))
  const [lastScan, setLastScan] = useState(() => LS.get('lastScan', null))

  const awardPoints = useCallback((binType) => {
    const pts = { hazardous: 25, compost: 15, recycle: 10, landfill: 5 }
    const earned = pts[binType] || 5
    setPoints(p => { const n = p + earned; LS.set('points', n); return n })

    // streak: increment if last scan was today or yesterday
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    setLastScan(prev => {
      if (prev === today) {
        // already scanned today, no streak change
      } else if (prev === yesterday) {
        setStreak(s => { const n = s + 1; LS.set('streak', n); return n })
      } else {
        setStreak(1); LS.set('streak', 1)
      }
      LS.set('lastScan', today)
      return today
    })
    return earned
  }, [])

  // API usage from this device — today + all-time, kept in localStorage
  const [usage, setUsage] = useState(() => loadUsage())

  const bumpUsage = useCallback((type, chars = 0) => {
    setUsage(u0 => {
      const u = rollDay(u0)
      const add = (b) => ({
        classifyCalls: b.classifyCalls + (type === 'classify' ? 1 : 0),
        chatCalls:     b.chatCalls     + (type === 'chat'     ? 1 : 0),
        ttsCalls:      b.ttsCalls      + (type === 'tts'      ? 1 : 0),
        totalChars:    b.totalChars    + (type === 'tts' ? chars : 0),
      })
      const next = { day: u.day, today: add(u.today), total: add(u.total) }
      LS.set('apiUsage', next)
      return next
    })
  }, [])

  // TTS helpers
  const stopSpeaking = useCallback(() => player.stop(), [])

  const reset = useCallback(() => {
    stopSpeaking()
    setImg64(null)
    setClsData(null)
    setAnaData(null)
    setHistory([])
    setPhase('idle')
    setError('')
  }, [stopSpeaking])

  return {
    img64, setImg64,
    clsData, setClsData,
    anaData, setAnaData,
    history, setHistory,
    phase, setPhase,
    error, setError,
    voice, setVoice,
    lang, setLang,
    ttsSpeed, setSpeed,
    city, setCity,
    settingsOpen, setSettingsOpen,
    speaking, speakingId,
    usage, bumpUsage,
    scanLog, addScan, clearLog,
    points, streak,
    awardPoints,
    stopSpeaking,
    reset,
  }
}
