import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowRight } from 'lucide-react'
import { tools } from '../tools'

gsap.registerPlugin(ScrollTrigger)
const Studio = lazy(() => import('../scene/Studio'))
const hasWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? null : this.props.children }
}

export default function Cinematic() {
  const root = useRef<HTMLDivElement>(null)
  const scroll = useRef(0)
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [gl] = useState(() => !reduced && hasWebGL())
  const [active, setActive] = useState(true)

  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis()
    const tick = (t: number) => lenis.raf(t * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: s => { scroll.current = s.progress } })
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onToggle: s => setActive(s.isActive) })
      gsap.from('.hero > *', { opacity: 0, y: 60, filter: 'blur(14px)', stagger: .2, duration: 1.4, ease: 'power3.out' })
      gsap.to('.hero', { y: -80, opacity: 0, filter: 'blur(8px)', ease: 'none', scrollTrigger: { trigger: '.hero-wrap', start: 'top top', end: 'bottom 30%', scrub: true } })
      gsap.utils.toArray<HTMLElement>('.stage').forEach(el => {
        const panel = el.querySelector('.panel')!
        gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 20%', scrub: true } })
          .fromTo(panel, { opacity: 0, scale: .75, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1 })
          .from(panel.querySelectorAll('.glass > *'), { y: 30, opacity: 0, stagger: .15, duration: .6 }, .2)
          .to(panel, { opacity: 0, scale: 1.15, filter: 'blur(8px)', duration: 1 }, 2)
      })
    }, root)
    return () => { ctx.revert(); gsap.ticker.remove(tick); lenis.destroy() }
  }, [reduced])

  return (
    <div ref={root} className="cinema relative -mt-16">
      {gl && <div className="sticky top-0 h-[100svh]"><Safe><Suspense fallback={null}><Studio scroll={scroll} active={active} /></Suspense></Safe></div>}
      <div className={`relative ${gl ? '-mt-[100svh]' : ''}`}>
        <section className="hero-wrap flex h-[100svh] flex-col px-4 pb-4 pt-20">
          <div className="hero mx-auto w-full max-w-3xl">
            <h1 className="headline">CreatorKit <span>your creative universe</span></h1>
            <div className="mt-4 flex items-center justify-between gap-4">
              <button className="cta shrink-0" onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })}>Explore CreatorKit <span><ArrowRight size={18} aria-hidden /></span></button>
              <p className="max-w-[15rem] text-sm text-slate-600">Powered by intelligent tools for titles, scripts, captions and more.</p>
            </div>
          </div>
          <ul className="hero mx-auto mt-auto grid w-full max-w-2xl grid-cols-3 items-end gap-2 sm:gap-4">
            {[['8', 'free AI tools'], ['0', 'sign-ups needed'], ['3', 'made for YouTube, Instagram and blogs']].map(([n, t], i) => (
              <li key={t} className={`animate-float ${i === 1 ? 'pb-0' : ''}`} style={{ animationDelay: `${i * -2}s` }}>
                <div className="glass p-3 sm:p-5"><b className="text-3xl font-semibold text-blue-600 sm:text-5xl">{n}</b><p className="mt-1 text-xs text-slate-700 sm:text-sm">{t}</p></div>
              </li>
            ))}
          </ul>
        </section>
        {tools.map((t, i) => (
          <section key={t.slug} id={i === 0 ? 'showcase' : undefined} className={`stage flex h-[100svh] items-end justify-center px-5 pb-8 landscape:items-center landscape:pb-0 ${i % 2 ? 'landscape:justify-end' : 'landscape:justify-start'} landscape:px-[7vw]`}>
            <div className="panel w-full max-w-md">
              <div className="glass p-6">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-white"><t.icon size={24} aria-hidden /></span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{t.name}</h2>
                <p className="mb-5 mt-2 text-slate-600">{t.blurb}</p>
                <Link to={`/tools/${t.slug}`} className="cta">Open Tool <span><ArrowRight size={18} aria-hidden /></span></Link>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
