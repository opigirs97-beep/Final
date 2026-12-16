import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { tools } from '../tools'

// Hero with a tilted 3D board of tool tiles. CSS transforms only, so it stays light on phones.
export default function Cinematic() {
  return (
    <section className="cinema overflow-hidden px-4 pb-8 pt-10 text-center">
      <h1 className="headline rise">CreatorKit <span>your creative universe</span></h1>
      <p className="rise mx-auto mt-3 max-w-sm text-sm text-slate-600">Powered by intelligent tools for titles, scripts, captions and more.</p>
      <button className="cta rise mt-5" onClick={() => document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' })}>Explore CreatorKit <span><ArrowRight size={18} aria-hidden /></span></button>
      <div className="deck">
        {tools.map((t, i) => (
          <Link key={t.slug} to={`/tools/${t.slug}`} aria-label={t.name} title={t.name} className="tile" style={{ animationDelay: `${(i % 4 + Math.floor(i / 4)) * -.5}s` }}>
            <t.icon size={28} aria-hidden />
          </Link>
        ))}
      </div>
      <p className="text-sm font-medium text-slate-600">8 free tools · No sign-up · Tap a tile to open it</p>
    </section>
  )
}
