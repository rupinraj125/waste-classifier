import React, { useRef, useCallback, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BIN_INFO } from './constants.js'
import { classify as apiClassify, analyze as apiAnalyze, chat as apiChat } from './api.js'
import { player, buildScript } from './speech.js'
import { useStore } from './useStore.js'

import Header            from './components/Header.jsx'
import CameraZone        from './components/CameraZone.jsx'
import Skeleton          from './components/Skeleton.jsx'
import AnalysisCard      from './components/AnalysisCard.jsx'
import ChatCard          from './components/ChatCard.jsx'
import BottomBar         from './components/BottomBar.jsx'
import SettingsDrawer    from './components/SettingsDrawer.jsx'
import Footer            from './components/Footer.jsx'
import ConfidenceWarning from './components/ConfidenceWarning.jsx'
import ScanHistory       from './components/ScanHistory.jsx'
import StreakBar         from './components/StreakBar.jsx'
import Splash            from './components/Splash.jsx'
import CameraModal       from './components/CameraModal.jsx'
import HowItWorks        from './components/HowItWorks.jsx'

const haptic = (p) => { try { navigator.vibrate?.(p) } catch {} }

export default function App() {
  const store = useStore()
  const captureRef = useRef(null)   // native camera (phones)
  const uploadRef  = useRef(null)   // file picker (all devices)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [chatLoading, setChatLoading] = useState(false)
  const [earnedNow, setEarnedNow]     = useState(0)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [showIntro, setShowIntro] = useState(() => {
    try { return !sessionStorage.getItem('introSeen') } catch { return true }
  })
  const langSeq = useRef(0)     // drops stale responses when language is switched quickly

  // PWA install prompt capture
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const binInfo = store.clsData
    ? (BIN_INFO[store.clsData.bin?.type] || BIN_INFO.landfill)
    : BIN_INFO.recycle
  const acColor = binInfo.color

  // ── CSS accent vars ────────────────────────────────────────────
  useEffect(() => {
    const r = document.documentElement
    r.style.setProperty('--ac',  binInfo.color)
    r.style.setProperty('--acl', '#7aadff')
    r.style.setProperty('--acg', binInfo.glow)
    r.style.setProperty('--acs', binInfo.soft)
  }, [binInfo])

  // ── Load image ─────────────────────────────────────────────────
  const handleFile = useCallback((file) => {
    if (!file) return
    haptic(10)
    setCameraOpen(false)
    const url = URL.createObjectURL(file)
    const im  = new Image()
    im.onload = () => {
      const MAX = 640, s = Math.min(1, MAX / Math.max(im.width, im.height))
      const cv = document.createElement('canvas')
      cv.width  = Math.round(im.width * s)
      cv.height = Math.round(im.height * s)
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height)
      store.stopSpeaking()
      store.setClsData(null)
      store.setAnaData(null)
      store.setHistory([])
      store.setError('')
      store.setImg64(cv.toDataURL('image/jpeg', .88))
      cv.width = cv.height = 0      // release canvas backing store immediately
      URL.revokeObjectURL(url)
      store.setPhase('loaded')
    }
    im.onerror = () => {
      URL.revokeObjectURL(url)
      store.setError('Could not read that image (HEIC/RAW?) — try a JPG or PNG.')
    }
    im.src = url
  }, [store])

  // ── Camera / upload ────────────────────────────────────────────
  // Phones → the OS camera app (best quality, no permission prompt).
  // Laptops/desktops → live webcam modal. No getUserMedia → file picker.
  const openUpload = useCallback(() => { setCameraOpen(false); uploadRef.current?.click() }, [])
  const openCamera = useCallback(() => {
    const touchFirst = window.matchMedia?.('(pointer: coarse)').matches && navigator.maxTouchPoints > 0
    if (touchFirst) captureRef.current?.click()
    else if (navigator.mediaDevices?.getUserMedia) setCameraOpen(true)
    else uploadRef.current?.click()
  }, [])
  const busy = store.phase === 'classifying' || store.phase === 'analysing'

  // Paste an image from the clipboard (Ctrl/⌘+V) — screenshots, copied photos
  useEffect(() => {
    const onPaste = (e) => {
      if (busy) return
      const item = [...(e.clipboardData?.items || [])].find(i => i.kind === 'file' && i.type.startsWith('image/'))
      if (!item) return              // let normal text paste through (chat box)
      e.preventDefault()
      handleFile(item.getAsFile())
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [busy, handleFile])

  // ── TTS — langCode explicit to avoid stale-closure language on switch ──
  const triggerTTS = useCallback((text, langCode = null) =>
    player.speak(text, {
      lang:  langCode || store.lang.code,
      voice: store.voice.id,
      speed: store.ttsSpeed?.pace ?? 1,
      onRequest: (chars) => store.bumpUsage('tts', chars),
    }), [store])

  // ── Classify + Analyse ─────────────────────────────────────────
  const handleAnalyse = useCallback(async () => {
    if (!store.img64) return
    haptic([20, 10, 20])
    store.setPhase('classifying')
    store.setError('')
    try {
      const c = await apiClassify(store.img64)
      store.bumpUsage('classify')
      if (c.error) throw new Error(c.error)
      store.setClsData(c)
      haptic(15)
      store.setPhase('analysing')

      const a = await apiAnalyze(c.class, c.category || c.class, c.bin?.type, c.confidence, c.is_waste !== false, store.lang.code)
      store.bumpUsage('chat')
      if (a.error) throw new Error(a.error)
      store.setAnaData(a)
      store.setPhase('result')
      store.setHistory([])

      // Award points + streak
      const pts = store.awardPoints(c.bin?.type)
      setEarnedNow(pts)
      setTimeout(() => setEarnedNow(0), 3000)
      haptic([10, 50, 20, 50, 30])

      // Add to scan log
      store.addScan({
        label:   c.class,
        binType: c.bin?.type,
        img64:   store.img64,
        ts:      Date.now(),
      })

      // Auto-speak
      triggerTTS(buildScript(a, c, store.lang.code))

    } catch (err) {
      store.setPhase(store.clsData ? 'result' : 'loaded')
      store.setError('Could not identify — try a clearer, closer photo.')
      haptic([50, 100, 50])
      console.error(err)
    }
  }, [store, triggerTTS])

  // ── Confidence: user manually confirms an alternative ──────────
  const handleConfirm = useCallback(async (confirmedLabel, confirmedCategory, confirmedBin) => {
    if (!store.clsData) return
    haptic(10)
    const binType = BIN_INFO[confirmedBin] ? confirmedBin : store.clsData.bin?.type
    const updated = {
      ...store.clsData,
      class: confirmedLabel, category: confirmedCategory, confidence: 1.0,
      bin: { ...store.clsData.bin, type: binType, emoji: BIN_INFO[binType]?.emoji },
      hazardous:  binType === 'hazardous',
      recyclable: binType === 'recycle',
    }
    store.setClsData(updated)
    store.setAnaData(null)
    store.setPhase('analysing')
    try {
      const a = await apiAnalyze(confirmedLabel, confirmedCategory, updated.bin?.type, 1.0, updated.is_waste !== false, store.lang.code)
      store.bumpUsage('chat')
      if (!a.error) {
        store.setAnaData(a)
        store.setPhase('result')
        triggerTTS(buildScript(a, updated, store.lang.code))
      }
    } catch {}
  }, [store, triggerTTS])

  // ── Language change — retranslate + auto-speak in NEW language ───────────
  const handleLangChange = useCallback(async (newLang) => {
    store.stopSpeaking()           // stop any current audio immediately
    store.setLang(newLang)         // update lang state
    const seq = ++langSeq.current
    if (!(store.clsData && store.anaData)) return
    const cls = store.clsData
    store.setAnaData(null)         // show skeleton while refetching
    try {
      const a = await apiAnalyze(
        cls.class, cls.category || cls.class, cls.bin?.type, cls.confidence,
        cls.is_waste !== false, newLang.code
      )
      store.bumpUsage('chat')
      if (seq !== langSeq.current) return      // user switched again meanwhile
      if (a.error) return
      store.setAnaData(a)
      triggerTTS(buildScript(a, cls, newLang.code), newLang.code)

      // Retranslate chat history (in parallel, not one call at a time)
      if (store.history.length > 0) {
        const newHistory = await Promise.all(store.history.map(async (msg) => {
          if (msg.role !== 'assistant') return msg
          try {
            const r = await apiChat(
              cls.class, cls.category || cls.class, cls.bin?.type, cls.confidence, newLang.code,
              [{ role: 'user', content: `Translate this to ${newLang.label}, keep the same meaning and tone: "${msg.content}"` }]
            )
            store.bumpUsage('chat')
            return { ...msg, content: r.text || msg.content }
          } catch { return msg }
        }))
        if (seq === langSeq.current) store.setHistory(newHistory)
      }
    } catch {}
  }, [store, triggerTTS])

  // ── Chat send ──────────────────────────────────────────────────
  const handleChatSend = useCallback(async (text) => {
    if (!store.clsData) return
    haptic(8)
    const userMsg = { role: 'user', content: text }
    store.setHistory(h => [...h, userMsg])
    setChatLoading(true)
    try {
      const r = await apiChat(
        store.clsData.class, store.clsData.category || store.clsData.class,
        store.clsData.bin?.type, store.clsData.confidence,
        store.lang.code, [...store.history, userMsg]
      )
      store.bumpUsage('chat')
      if (r.error || !r.text) throw new Error('no text')
      const botMsg = { role: 'assistant', content: r.text, provider: r.provider }
      store.setHistory(h => [...h, botMsg])
      triggerTTS(r.text)
    } catch {
      store.setHistory(h => [...h, { role: 'assistant', content: 'Could not answer that right now — please try again.', provider: null }])
    } finally { setChatLoading(false) }
  }, [store, triggerTTS])

  // ── Read aloud ─────────────────────────────────────────────────
  const handleReadAloud = useCallback(() => {
    if (!store.anaData || !store.clsData) return
    triggerTTS(buildScript(store.anaData, store.clsData, store.lang.code))
  }, [store, triggerTTS])

  const idle = store.phase === 'idle'
  const inputProps = {
    type: 'file', accept: 'image/*', style: { display: 'none' },
    onChange: (e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' },
  }

  return (
    <div className="app">
      <AnimatePresence>
        {showIntro && (
          <Splash key="splash" onDone={() => {
            try { sessionStorage.setItem('introSeen', '1') } catch {}
            setShowIntro(false)
          }} />
        )}
      </AnimatePresence>

      <Header lang={store.lang} onLangChange={handleLangChange} onSettingsOpen={() => store.setSettingsOpen(true)} acColor={acColor} />

      <main className="app-main">
        {/* ── Left: capture ─────────────────────────────────── */}
        <section className="col-capture" aria-label="Photo">
          <StreakBar points={store.points} streak={store.streak} earnedNow={earnedNow} />

          <CameraZone
            img64={store.img64} clsData={store.clsData} phase={store.phase}
            onFile={handleFile} onPick={openUpload}
          />

          <BottomBar
            phase={store.phase}
            onTakePhoto={openCamera} onUpload={openUpload}
            onAnalyse={handleAnalyse} onReset={store.reset}
          />
        </section>

        {/* ── Right: results ────────────────────────────────── */}
        <section className="col-results" aria-label="Result" aria-live="polite">
          <AnimatePresence>
            {store.error && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                role="alert"
                style={{ textAlign: 'center', fontSize: 13, color: '#fca5a5', padding: '10px 12px', borderRadius: 12, background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)' }}
              >{store.error}</motion.div>
            )}
          </AnimatePresence>

          {/* Confidence warning */}
          <AnimatePresence>
            {store.clsData && store.clsData.confidence < 0.6 && store.phase === 'result' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ConfidenceWarning clsData={store.clsData} onConfirm={handleConfirm} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Skeleton */}
          <AnimatePresence>
            {(store.phase === 'analysing' || store.phase === 'classifying') && !store.anaData && (
              <motion.div key="skel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Skeleton />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Analysis card */}
          <AnimatePresence>
            {store.anaData && (
              <motion.div key="ana" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <AnalysisCard
                  ana={store.anaData}
                  cls={store.clsData}
                  speaking={store.speaking}
                  onReadAloud={handleReadAloud}
                  onStop={store.stopSpeaking}
                  city={store.city}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat */}
          <AnimatePresence>
            {store.phase === 'result' && store.anaData && (
              <motion.div key="chat" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <ChatCard
                  history={store.history}
                  loading={chatLoading}
                  onSend={handleChatSend}
                  onListen={(text) => triggerTTS(text)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Idle: history + how it works */}
          {(idle || store.phase === 'loaded') && !store.anaData && (
            <>
              {store.scanLog.length > 0 && <ScanHistory log={store.scanLog} onClear={store.clearLog} />}
              <HowItWorks />
            </>
          )}

          {/* PWA install banner */}
          <AnimatePresence>
            {installPrompt && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="card"
                style={{ display: 'flex', alignItems: 'center', gap: 10, borderRadius: 16, padding: '10px 14px' }}
              >
                <span style={{ fontSize: 20 }}>📲</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx)' }}>Install Which Bin?</div>
                  <div style={{ fontSize: 11.5, color: 'var(--tx3)' }}>Add to your home screen for instant access</div>
                </div>
                <button
                  onClick={async () => {
                    installPrompt.prompt()
                    const { outcome } = await installPrompt.userChoice
                    if (outcome === 'accepted') setInstallPrompt(null)
                  }}
                  className="btn btn-primary" style={{ flex: 'none', minHeight: 36, padding: '0 14px', fontSize: 13, borderRadius: 10 }}
                >
                  Install
                </button>
                <button onClick={() => setInstallPrompt(null)} aria-label="Dismiss" style={{ color: 'var(--tx3)', fontSize: 20, lineHeight: 1, width: 32, height: 32 }}>×</button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <Footer />

      {/* Hidden pickers: capture → phone camera app, upload → gallery / file browser */}
      <input ref={captureRef} {...inputProps} capture="environment" />
      <input ref={uploadRef}  {...inputProps} />

      <AnimatePresence>
        {cameraOpen && (
          <CameraModal key="cam" onCapture={handleFile} onClose={() => setCameraOpen(false)} onUploadInstead={openUpload} />
        )}
      </AnimatePresence>

      <SettingsDrawer
        open={store.settingsOpen}
        onClose={() => store.setSettingsOpen(false)}
        voice={store.voice}
        onVoiceChange={(v) => { store.setVoice(v); store.stopSpeaking() }}
        lang={store.lang}
        onLangChange={handleLangChange}
        ttsSpeed={store.ttsSpeed}
        onSpeedChange={store.setSpeed}
        city={store.city}
        onCityChange={store.setCity}
        usage={store.usage}
        points={store.points}
        streak={store.streak}
      />
    </div>
  )
}
