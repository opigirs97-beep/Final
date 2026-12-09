import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, Check, Clock, Copy, Heart, RefreshCw, Sparkles } from 'lucide-react'
import { tools } from '../tools'
import { useList, useSEO } from '../lib'
export default function ToolPage() {
  const { slug } = useParams()
  const tool = tools.find(t => t.slug === slug)
  const [vals, setVals] = useState<Record<string, string>>({})
  const [out, setOut] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [ready, setReady] = useState<boolean | null>(null)
  const [paused, setPaused] = useState(false)
  const [favs, setFavs] = useList('ck:favs')
  const [recent, setRecent] = useList('ck:recent')
  useSEO(tool ? `${tool.name} — Free | CreatorKit AI` : 'Tool not found | CreatorKit AI', tool ? `${tool.blurb} Free, no sign-up required.` : '')
  useEffect(() => { setVals({}); setOut(''); setErr('') }, [slug])
  useEffect(() => {
    const check = () => fetch('/api/generate').then(r => r.json()).then(d => { setReady(!!d.configured); setPaused(!!d.paused) }).catch(() => setReady(false))
    check()
    const t = setInterval(check, 60000)
    return () => clearInterval(t)
  }, [])
  if (!tool) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Tool not found</h1><Link to="/" className="btn-primary mt-6">Browse all tools</Link></div>
  const fav = favs.includes(tool.slug)
  async function run() {
    if (!tool) return
    const values = Object.fromEntries(tool.fields.map(f => [f.name, (vals[f.name] ?? f.options?.[0] ?? '').trim()]))
    const need = tool.fields.find(f => !f.options && !f.optional && !values[f.name])
    if (need) { setErr(`Please fill in “${need.label}”.`); return }
    setBusy(true); setErr('')
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug: tool.slug, values }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { if (d.code === 'paused') setPaused(true); throw new Error(d.error || 'Request failed.') }
      setPaused(false); setOut(d.text || ''); setRecent([tool.slug, ...recent.filter(s => s !== tool.slug)].slice(0, 6))
    } catch (e) { setErr(e instanceof Error ? e.message : 'Something went wrong.') } finally { setBusy(false) }
  }
  const copy = () => navigator.clipboard.writeText(out).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) }).catch(() => setErr('Copy failed. Select the text and copy it manually.'))
  const I = tool.icon
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-500 hover:text-ink">← All tools</Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-indigo-100 to-sky-100 text-indigo-600"><I size={22} aria-hidden /></span><div><h1 className="text-2xl font-bold tracking-tight">{tool.name}</h1><p className="text-sm text-slate-500">{tool.blurb}</p></div></div>
        <button className="btn-ghost !p-2.5" aria-pressed={fav} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'} onClick={() => setFavs(fav ? favs.filter(s => s !== tool.slug) : [tool.slug, ...favs])}><Heart size={18} className={fav ? 'fill-rose-400 text-rose-400' : ''} /></button>
      </div>
      {ready === false && <div role="status" className="mt-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden /><p><b>AI isn’t set up yet.</b> Add <code>AI_API_KEY</code> (and <code>AI_PROVIDER</code>) to your server environment, then restart. See README.md.</p></div>}
      {paused && <div role="status" className="mt-6 flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900"><Clock size={18} className="mt-0.5 shrink-0" aria-hidden /><p><b>Tools are taking a short break.</b> Our free AI credits have run out for now. They switch back on automatically when credits return, so please try again a little later.</p></div>}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form className="card space-y-4 p-6" onSubmit={e => { e.preventDefault(); run() }}>
          {tool.fields.map(f => (
            <div key={f.name}>
              <label htmlFor={f.name} className="mb-1.5 block text-sm font-medium">{f.label}</label>
              {f.options ? <select id={f.name} className="input" value={vals[f.name] ?? f.options[0]} onChange={e => setVals({ ...vals, [f.name]: e.target.value })}>{f.options.map(o => <option key={o}>{o}</option>)}</select>
                : f.long ? <textarea id={f.name} rows={4} className="input" placeholder={f.placeholder} value={vals[f.name] ?? ''} onChange={e => setVals({ ...vals, [f.name]: e.target.value })} maxLength={500} />
                : <input id={f.name} className="input" placeholder={f.placeholder} value={vals[f.name] ?? ''} onChange={e => setVals({ ...vals, [f.name]: e.target.value })} maxLength={500} />}
            </div>
          ))}
          {err && !paused && <p role="alert" className="text-sm text-rose-600">{err}</p>}
          <button className="btn-primary w-full" disabled={busy || ready === false || paused}><Sparkles size={16} aria-hidden />{busy ? 'Generating…' : paused ? 'Back soon' : 'Generate'}</button>
        </form>
        <div className="card p-6" aria-live="polite">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Results</h2>
            {out && !busy && <div className="flex gap-2"><button className="btn-ghost !px-3 !py-1.5" onClick={run} disabled={paused}><RefreshCw size={14} aria-hidden />Regenerate</button><button className="btn-primary !px-3 !py-1.5" onClick={copy}>{copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied ? 'Copied' : 'Copy'}</button></div>}
          </div>
          {busy ? <div className="mt-4 space-y-3" role="status" aria-label="Generating">{[90, 75, 85, 60, 80].map(w => <div key={w} className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${w}%` }} />)}</div>
            : out ? <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">{out}</pre>
            : <p className="mt-4 text-sm text-slate-500">Your results will appear here. Fill in the form and press Generate.</p>}
        </div>
      </div>
    </section>
  )
}
