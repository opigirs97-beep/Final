// Plain CommonJS on purpose: no imports or TypeScript settings that can break the serverless function at load time.
const T = 'Output only the results, no preamble. '
const prompts = {
  'youtube-title-generator': v => `${T}Write 10 click-worthy but honest YouTube titles (under 70 characters each) for a video about: ${v.topic}. Tone: ${v.tone}. Number them.`,
  'youtube-description-generator': v => `${T}Write an SEO-optimized YouTube description for a video titled "${v.title}". Key points: ${v.points || 'n/a'}. Include a 2-line hook, a summary, a timestamps placeholder and a short call to action.`,
  'youtube-tags-generator': v => `${T}Give 20 YouTube tags for a video about: ${v.topic}. Mix broad and long-tail tags. Output one comma-separated line.`,
  'hashtag-generator': v => `${T}Give 20 relevant ${v.platform} hashtags for: ${v.topic}. Mix popular and niche. One line, space-separated.`,
  'thumbnail-idea-generator': v => `${T}Give 5 YouTube thumbnail concepts for: ${v.topic}. For each: layout, 3-5 word overlay text, colors and facial expression.`,
  'video-script-idea-generator': v => `${T}Write 5 video script outlines for: ${v.topic} (length: ${v.length}). For each: hook, 3-5 main beats and a closing call to action.`,
  'instagram-caption-generator': v => `${T}Write 5 Instagram captions for: ${v.topic}. Tone: ${v.tone}. Use emojis sparingly and end with a call to action.`,
  'content-idea-generator': v => `${T}Give 15 original content ideas for a ${v.niche} creator on ${v.platform}. One line each, with a short reason it works.`,
}
const clip = s => String(s == null ? '' : s).slice(0, 500)

// Credit guard: when the provider says credits/quota are used up, tools pause for COOLDOWN_MS.
// After the cooldown the next request tries again, so tools resume by themselves once credits return.
// (State lives in the running function instance, so it is best-effort rather than global.)
let pausedUntil = 0
const COOLDOWN_MS = 10 * 60 * 1000
const outOfCredits = (status, d) => {
  if (status === 402) return true
  if (![400, 403, 429].includes(status)) return false
  return /quota|credit|billing|insufficient|balance|neurons|allocation|exceeded/i.test(JSON.stringify(d).slice(0, 1000))
}
const pausedReply = res => res.status(503).json({ code: 'paused', error: 'Our free AI credits have run out for now. Tools switch back on automatically when credits return.' })

module.exports = async function handler(req, res) {
  const key = (process.env.AI_API_KEY || '').trim()
  const provider = (process.env.AI_PROVIDER || 'anthropic').trim().toLowerCase()
  const model = (process.env.AI_MODEL || '').trim()
  const account = (process.env.CF_ACCOUNT_ID || '').trim()
  if (req.method === 'GET') return res.status(200).json({ configured: !!key && (provider !== 'cloudflare' || !!account), paused: Date.now() < pausedUntil })
  if (!key) return res.status(503).json({ error: 'AI is not configured on the server yet.' })
  const body = req.body || {}
  const build = prompts[body.slug]
  if (req.method !== 'POST' || !build) return res.status(400).json({ error: 'Unknown tool.' })
  if (Date.now() < pausedUntil) return pausedReply(res)
  const v = {}
  const values = body.values || {}
  for (const k of Object.keys(values).slice(0, 10)) v[k] = clip(values[k])
  const prompt = build(v)
  const h = { 'content-type': 'application/json' }
  try {
    let r
    if (provider === 'cloudflare') {
      if (!account) return res.status(503).json({ error: 'CF_ACCOUNT_ID is not set on the server yet.' })
      r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model || '@cf/meta/llama-3.1-8b-instruct'}`, { method: 'POST', headers: { ...h, authorization: `Bearer ${key}` }, body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] }) })
    } else if (provider === 'openai') {
      r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { ...h, authorization: `Bearer ${key}` }, body: JSON.stringify({ model: model || 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }] }) })
    } else if (provider === 'gemini') {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent`, { method: 'POST', headers: { ...h, 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) })
    } else {
      r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { ...h, 'x-api-key': key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: model || 'claude-haiku-5-5', max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }) })
    }
    const d = await r.json().catch(() => ({}))
    if (!r.ok) {
      console.error('AI provider error', provider, r.status, JSON.stringify(d).slice(0, 300))
      if (outOfCredits(r.status, d)) { pausedUntil = Date.now() + COOLDOWN_MS; return pausedReply(res) }
      return res.status(502).json({ error: 'The AI provider returned an error. Check your key, account ID, model and quota.' })
    }
    const text = (d.result && d.result.response) || (d.content && d.content[0] && d.content[0].text) || (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text) || ''
    return res.status(200).json({ text })
  } catch (e) {
    console.error('Generate failed', e && e.message)
    return res.status(500).json({ error: 'Something went wrong. Please try again.' })
  }
}
