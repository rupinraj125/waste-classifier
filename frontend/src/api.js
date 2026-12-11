const post = async (url, body) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  try { return await res.json() }
  catch { return { error: `HTTP ${res.status}` } }   // e.g. HTML timeout page
}

export const classify = (image, lang) => post('/api/classify', { image, lang })

// Wake the serverless functions while the user is still choosing a photo,
// so the first real request doesn't pay the cold-start delay.
export const warmUp = () => {
  for (const fn of ['classify', 'chat', 'tts']) fetch(`/api/${fn}`, { method: 'GET' }).catch(() => {})
}

export const analyze = (label, category, bin, confidence, isWaste, lang) =>
  post('/api/chat', {
    type: 'analyze',
    label,
    category,
    bin,
    confidence,
    is_waste: isWaste,
    lang,
  })

// context = what the app already told the user (so answers stay consistent)
export const chat = (label, category, bin, confidence, lang, messages, context = '', city = '') =>
  post('/api/chat', {
    type: 'chat',
    label,
    category,
    bin,
    confidence,
    lang,
    messages,
    context,
    city,
  })

export const quota = async (fresh = false) => {
  const r = await fetch(`/api/quota${fresh ? '?fresh=1' : ''}`)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

// speed is a multiplier on the server's per-language pace (0.8 / 1.0 / 1.2)
export const tts = (text, languageCode, speaker, speed = 1) =>
  post('/api/tts', { text, language_code: languageCode, speaker, full: true, speed })


