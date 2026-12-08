import { prompts } from '../src/prompts'
const clip = (s: unknown) => String(s ?? '').slice(0, 500)
export default async function handler(req: any, res: any) {
  const key = process.env.AI_API_KEY
  const provider = process.env.AI_PROVIDER || 'anthropic'
  const model = process.env.AI_MODEL
  if (req.method === 'GET') return res.status(200).json({ configured: !!key })
  if (!key) return res.status(503).json({ error: 'AI is not configured on the server yet.' })
  const { slug, values } = req.body || {}
  const build = prompts[slug]
  if (req.method !== 'POST' || !build) return res.status(400).json({ error: 'Unknown tool.' })
  const v: Record<string, string> = {}
  for (const k of Object.keys(values || {}).slice(0, 10)) v[k] = clip(values[k])
  const prompt = build(v)
  const h = { 'content-type': 'application/json' }
  try {
    let r: Response
    if (provider === 'openai') r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { ...h, authorization: `Bearer ${key}` }, body: JSON.stringify({ model: model || 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }] }) })
    else if (provider === 'gemini') r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent`, { method: 'POST', headers: { ...h, 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) })
    else r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { ...h, 'x-api-key': key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: model || 'claude-haiku-5-5', max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }) })
    const d = await r.json()
    if (!r.ok) return res.status(502).json({ error: 'The AI provider returned an error. Check your key, model and quota.' })
    const text = d.content?.[0]?.text ?? d.choices?.[0]?.message?.content ?? d.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    return res.status(200).json({ text })
  } catch {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' })
  }
}
