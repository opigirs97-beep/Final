import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Gift, Lock, Search, Smartphone, Zap } from 'lucide-react'
import ToolCard from '../components/ToolCard'
import { categories, tools, type Tool } from '../tools'
import { useList, useSEO } from '../lib'
const why = [[Zap, 'Fast by design', 'Lightweight pages and quick results, even on mobile.'], [Gift, 'Free to use', 'Every core tool is free, with no sign-up.'], [Lock, 'Private by default', 'API keys stay on the server, never in your browser.'], [Smartphone, 'Mobile-first', 'Comfortable on a phone, tablet or desktop.']] as const
const steps = [['Pick a tool', 'Search or browse the toolkit.'], ['Describe your idea', 'Add a topic and choose a tone.'], ['Copy and publish', 'Regenerate until it feels right, then copy.']]
const faq = [['Is CreatorKit AI really free?', 'Yes. All core tools are free and need no account.'], ['Do I need to sign up?', 'No. Favorites and recent tools are saved in your browser.'], ['Can I use the results commercially?', 'Yes, but review and edit them before publishing.'], ['Which platforms does it support?', 'YouTube, Instagram, TikTok, X and blogs.']]
const floaters = [['Title ideas', '“5 Habits That Changed My Channel”', 'left-0 top-28'], ['SEO tags', 'youtube growth, creator tips', 'right-0 top-44'], ['Thumbnail concept', 'Bold text, surprised face', 'left-16 bottom-6']]
export default function Home() {
  const [q, setQ] = useState('')
  const [favs] = useList('ck:favs')
  const [recent] = useList('ck:recent')
  useSEO('CreatorKit AI — Free AI Tools for Content Creators', 'Free AI toolkit for YouTubers, Instagram creators and bloggers: titles, descriptions, tags, hashtags, thumbnails, scripts and captions.')
  useEffect(() => { if (location.hash) document.querySelector(location.hash)?.scrollIntoView() }, [])
  const list = tools.filter(t => (t.name + t.blurb + t.category).toLowerCase().includes(q.trim().toLowerCase()))
  const pick = (s: string[]) => s.map(x => tools.find(t => t.slug === x)).filter(Boolean) as Tool[]
  const go = () => document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' })
  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(60%_50%_at_50%_0%,rgba(99,102,241,.14),transparent),radial-gradient(40%_40%_at_90%_10%,rgba(56,189,248,.14),transparent),radial-gradient(35%_35%_at_5%_60%,rgba(52,211,153,.12),transparent)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto hidden h-full max-w-6xl lg:block" aria-hidden>
          {floaters.map(([a, b, pos], i) => <div key={a} style={{ animationDelay: `${i}s` }} className={`card absolute ${pos} w-56 animate-float bg-white/80 p-4 backdrop-blur`}><p className="text-xs font-semibold text-indigo-500">{a}</p><p className="mt-1 text-sm text-slate-600">{b}</p></div>)}
        </div>
        <div className="relative mx-auto max-w-3xl px-4 pb-20 pt-16 text-center sm:pt-24">
          <h1 className="bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl">Create Smarter. Grow Faster.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">Your all-in-one AI toolkit for creating better content and growing your audience.</p>
          <form role="search" onSubmit={e => { e.preventDefault(); go() }} className="relative mx-auto mt-8 max-w-xl">
            <label htmlFor="s" className="sr-only">Search tools</label>
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
            <input id="s" value={q} onChange={e => setQ(e.target.value)} placeholder="What do you want to create today?" className="input !rounded-2xl !py-4 pl-11 shadow-lg shadow-indigo-100" />
          </form>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button className="btn-primary" onClick={go}>Explore Free Tools</button>
            <Link to="/tools/youtube-title-generator" className="btn-ghost">Get Started <ArrowRight size={16} aria-hidden /></Link>
          </div>
        </div>
      </section>
      <section id="tools" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-2xl font-bold tracking-tight">{q ? `Results for “${q}”` : 'Popular AI tools'}</h2>
        {list.length ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map(t => <ToolCard key={t.slug} t={t} />)}</div>
          : <div className="card mt-6 p-10 text-center"><p className="font-medium">No tools match “{q}”.</p><button className="btn-ghost mt-4" onClick={() => setQ('')}>Clear search</button></div>}
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-2">
        {[['Recently used', recent, 'Tools you open will show up here.'], ['Favorites', favs, 'Tap the heart on any tool to save it here.']].map(([title, ids, empty]) => {
          const items = pick(ids as string[])
          return <div key={title as string} className="card p-6"><h2 className="font-semibold">{title as string}</h2>{items.length ? <ul className="mt-3 space-y-1">{items.map(t => <li key={t.slug}><Link className="text-sm text-indigo-600 hover:underline" to={`/tools/${t.slug}`}>{t.name}</Link></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">{empty as string}</p>}</div>
        })}
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold tracking-tight">Browse by category</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">{categories.map(([c, d]) => <button key={c} onClick={() => { setQ(c); go() }} className="card p-5 text-left transition hover:-translate-y-0.5"><h3 className="font-semibold">{c}</h3><p className="mt-1 text-sm text-slate-500">{d}</p></button>)}</div>
      </section>
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
        <h2 className="text-2xl font-bold tracking-tight">Why CreatorKit AI</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{why.map(([I, t, d]) => <div key={t} className="card p-5"><I size={20} className="text-emerald-500" aria-hidden /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-500">{d}</p></div>)}</div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">{steps.map(([t, d], i) => <li key={t} className="card p-5"><span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600">{i + 1}</span><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-500">{d}</p></li>)}</ol>
      </section>
      <section className="mx-auto max-w-3xl px-4">
        <h2 className="text-2xl font-bold tracking-tight">FAQ</h2>
        <div className="mt-6 space-y-3">{faq.map(([q2, a]) => <details key={q2} className="card group p-5"><summary className="cursor-pointer font-medium">{q2}</summary><p className="mt-2 text-sm text-slate-600">{a}</p></details>)}</div>
      </section>
    </>
  )
}
