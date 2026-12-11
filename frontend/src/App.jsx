import React, { useRef, useCallback, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BIN_INFO } from './constants.js'
import { classify as apiClassify, analyze as apiAnalyze, chat as apiChat, warmUp } from './api.js'
import { player, buildScript, stepsScript } from './speech.js'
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
import NotWasteCard      from './components/NotWasteCard.jsx'

const haptic = (p) => { try { navigator.vibrate?.(p) } catch {} }

export default function App() {
  const store = useStore()
  const captureRef = useRef(null)   // native camera (phones)
  const uploadRef  = useRef(null)   // file picker (all devices)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [chatLoading, setChatLoading] = useState(false)
  const [earnedNow, setEarnedNow]     = useState(0)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [showIntro, setShowIntro] = useState(true)   // intro plays on every load
  const langSeq = useRef(0)     // drops stale responses when language is switched quickly
  const busy = store.phase === 'classifying' || store.phase === 'analysing'

  // Wake the API functions while the intro plays (no cold start on the first scan)
  useEffect(() => { warmUp() }, [])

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
  // Any source (camera, upload, drop, paste) → validated 640px JPEG data URL.
  const handleFile = useCallback((file) => {
    if (!file) return
    setCameraOpen(false)
    const fail = (msg) => { store.setError(msg); haptic([50, 100, 50]) }
    if (file.type && !file.type.startsWith('image/')) return fail('That file isn’t an image — choose a photo (JPG or PNG).')
    if (file.size === 0) return fail('That image is empty — please try another photo.')
    if (file.size > 40 * 1024 * 1024) return fail('That image is too large (over 40 MB). Try a smaller photo or a screenshot of it.')
    haptic(10)
    const url = URL.createObjectURL(file)
    const im  = new Image()
    im.decoding = 'async'
    im.onload = () => {
      try {
        const w = im.naturalWidth, h = im.naturalHeight
        if (!w || !h) throw new Error('empty')
        if (Math.min(w, h) < 48) return fail('That image is too small to recognise — use a bigger photo.')
        const MAX = 640, sc = Math.min(1, MAX / Math.max(w, h))
        const cv = document.createElement('canvas')
        cv.width = Math.max(1, Math.round(w * sc))
        cv.height = Math.max(1, Math.round(h * sc))
        const ctx = cv.getContext('2d')
        ctx.fillStyle = '#fff'                       // transparent PNG/GIF → white, not black
        ctx.fillRect(0, 0, cv.width, cv.height)
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(im, 0, 0, cv.width, cv.height)
        const data = cv.toDataURL('image/jpeg', .88)
        cv.width = cv.height = 0                     // release canvas memory immediately
        if (!data || data.length < 1000) throw new Error('blank')
        store.stopSpeaking()
        store.setClsData(null)
        store.setAnaData(null)
        store.setHistory([])
        store.setError('')
        store.setImg64(data)
        store.setPhase('loaded')
      } catch {
        fail('Could not read that image — try a JPG or PNG photo.')
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    im.onerror = () => {
      URL.revokeObjectURL(url)
      fail('Could not open that image (HEIC/RAW formats may not work in this browser) — try a JPG or PNG.')
    }
    im.src = url
  }, [store])

  // ── Camera / upload ────────────────────────────────────────────
  // In-app camera on every device: the page never leaves the screen, so phones
  // can't discard it in the background (that made photos vanish on reload).
  // No camera API (old browser / http) → the OS camera app via <input capture>.
  const openUpload = useCallback(() => { setCameraOpen(false); uploadRef.current?.click() }, [])
  const openNativeCamera = useCallback(() => { setCameraOpen(false); captureRef.current?.click() }, [])
  const openCamera = useCallback(() => {
    if (navigator.mediaDevices?.getUserMedia && window.isSecureContext) setCameraOpen(true)
    else captureRef.current?.click()
  }, [])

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
  const ttsOpts = useCallback((lang) => ({
    lang, voice: store.voice.id, speed: store.ttsSpeed?.pace ?? 1,
    onRequest: (chars) => store.bumpUsage('tts', chars),
  }), [store])

  const finishWaste = useCallback(async (c, lang, announced) => {
    store.setPhase('analysing')
    const a = await apiAnalyze(c.class, c.category || c.class, c.bin?.type, c.confidence, true, lang)
    store.bumpUsage('chat')
    if (!a || a.error) throw new Error(a?.error || 'analyse failed')
    store.setAnaData(a)
    store.setPhase('result')
    store.setHistory([])

    const pts = store.awardPoints(c.bin?.type)
    setEarnedNow(pts)
    setTimeout(() => setEarnedNow(0), 3000)
    haptic([10, 50, 20, 50, 30])
    store.addScan({ label: c.class, binType: c.bin?.type, img64: store.img64, ts: Date.now() })

    // Continue straight on from the announcement, or read everything if there wasn't one
    if (announced !== null) player.append(stepsScript(a, lang), announced, ttsOpts(lang))
    else player.speak(buildScript(a, c, lang), ttsOpts(lang))
  }, [store, ttsOpts])

  const handleAnalyse = useCallback(async () => {
    if (!store.img64 || busy) return
    haptic([20, 10, 20])
    store.stopSpeaking()
    store.setError('')
    store.setAnaData(null)
    store.setPhase('classifying')
    const lang = store.lang.code

    let c
    try {
      c = await apiClassify(store.img64, lang)
      store.bumpUsage('classify')
      if (!c || c.error || !c.class) throw new Error(c?.error || 'classify failed')
    } catch (err) {
      console.error(err)
      store.setPhase('loaded')
      store.setError('Could not identify it — check your connection and try again.')
      haptic([50, 100, 50])
      return
    }
    store.setClsData(c)
    haptic(15)

    // Not a disposable item (a face, a pet, a screenshot, a blurry shot…)
    if (c.is_waste === false) {
      store.setPhase('result')
      if (c.announce) player.speak(c.announce, ttsOpts(lang))
      return
    }

    // Say "This is X, it goes in Y" immediately while the steps are being written
    let announced = null
    if (c.announce) { player.speak(c.announce, ttsOpts(lang)); announced = player.token }

    try {
      await finishWaste(c, lang, announced)
    } catch (err) {
      console.error(err)
      store.setClsData(null)
      store.setPhase('loaded')
      store.setError('Could not load the steps right now — tap Identify to try again.')
      haptic([50, 100, 50])
    }
  }, [store, busy, ttsOpts, finishWaste])

  // User says a "not waste" photo really is waste → sort it anyway
  const handleAnalyseAnyway = useCallback(async () => {
    const c0 = store.clsData
    if (!c0) return
    const c = { ...c0, is_waste: true, category: 'other', bin: { type: 'landfill', color: 'black', emoji: '🗑️' }, top3: [], announce: '' }
    store.stopSpeaking()
    store.setClsData(c)
    try { await finishWaste(c, store.lang.code, null) }
    catch { store.setPhase('result'); store.setClsData(c0); store.setError('Could not load the steps right now — try again.') }
  }, [store, finishWaste])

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
  const barProps = {
    phase: store.phase, notWaste: store.clsData?.is_waste === false, onTakePhoto: openCamera, onUpload: openUpload,
    onAnalyse: handleAnalyse, onReset: store.reset,
    speaking: store.speaking, canListen: !!store.anaData, onListen: handleReadAloud, onStop: store.stopSpeaking,
  }
  const inputProps = {
    type: 'file', accept: 'image/*', style: { display: 'none' },
    onChange: (e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' },
  }

  return (
    <div className="app">
      <AnimatePresence>
        {showIntro && (
          <Splash key="splash" onDone={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      <Header lang={store.lang} onLangChange={handleLangChange} onSettingsOpen={() => store.setSettingsOpen(true)} acColor={acColor} />

      <main className={`app-main${['classifying', 'analysing', 'result'].includes(store.phase) ? ' has-result' : ''}`}>
        {/* ── Left: capture ─────────────────────────────────── */}
        <section className="col-capture" aria-label="Photo">
          <StreakBar points={store.points} streak={store.streak} earnedNow={earnedNow} />

          <CameraZone
            img64={store.img64} clsData={store.clsData} phase={store.phase}
            onFile={handleFile} onPick={openUpload}
          />

          <div className="desktop-only"><BottomBar {...barProps} /></div>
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

          {/* Not waste: face, pet, screenshot, blurry… */}
          {store.clsData?.is_waste === false && store.phase === 'result' && (
            <NotWasteCard cls={store.clsData} onAnalyseAnyway={handleAnalyseAnyway}
              onListen={(t) => player.speak(t, ttsOpts(store.lang.code))} />
          )}

          {/* Confidence warning */}
          <AnimatePresence>
            {store.clsData && store.clsData.is_waste !== false && store.clsData.confidence < 0.6 && store.phase === 'result' && (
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
                  speakingId={store.speakingId}
                  onReadAloud={handleReadAloud}
                  onStop={store.stopSpeaking}
                  onSpeak={(text, langCode, id) => player.speak(text, { ...ttsOpts(langCode), id })}
                  city={store.city}
                  lang={store.lang.code}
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
              {store.scanLog.length > 0 && <div className="hide-short"><ScanHistory log={store.scanLog} onClear={store.clearLog} /></div>}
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
          <Footer />
        </section>
      </main>

      {/* Mobile: action bar sits at the bottom of the screen (thumb zone) */}
      <div className="mobile-only"><BottomBar {...barProps} /></div>

      {/* Hidden pickers: capture → phone camera app, upload → gallery / file browser */}
      <input ref={captureRef} {...inputProps} capture="environment" />
      <input ref={uploadRef}  {...inputProps} />

      <AnimatePresence>
        {cameraOpen && (
          <CameraModal key="cam" onCapture={handleFile} onClose={() => setCameraOpen(false)} onUploadInstead={openUpload} onNativeCamera={openNativeCamera} />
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
