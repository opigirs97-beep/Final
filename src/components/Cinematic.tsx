import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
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
      gsap.to('.hero', { scale: 1.6, opacity: 0, filter: 'blur(12px)', ease: 'none', scrollTrigger: { trigger: '.hero-wrap', start: 'top top', end: 'bottom 30%', scrub: true } })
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
        <section className="hero-wrap grid h-[100svh] place-items-center px-4 text-center">
          <div className="hero">
            <h1 className="title3d">CREATORKIT</h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-slate-200 sm:text-2xl">Your Creative Universe. Powered by Intelligent Tools.</p>
            <button className="cta mt-8" onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })}>Explore CreatorKit</button>
            <p className="mt-4"><a href="#tools" className="text-sm text-slate-400 underline underline-offset-4">Skip to all tools</a></p>
          </div>
        </section>
        {tools.map((t, i) => (
          <section key={t.slug} id={i === 0 ? 'showcase' : undefined} className={`stage flex h-[100svh] items-end justify-center px-5 pb-8 landscape:items-center landscape:pb-0 ${i % 2 ? 'landscape:justify-end' : 'landscape:justify-start'} landscape:px-[7vw]`}>
            <div className="panel w-full max-w-md">
              <div className="glass">
                <t.icon size={28} aria-hidden className="text-amber-300" />
                <h2 className="mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl">{t.name}</h2>
                <p className="mt-3 text-slate-300">{t.blurb}</p>
                <Link to={`/tools/${t.slug}`} className="cta mt-6">Open Tool</Link>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
