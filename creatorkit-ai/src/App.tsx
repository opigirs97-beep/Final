import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Menu, Sparkles, X } from 'lucide-react'
import Home from './pages/Home'
import ToolPage from './pages/ToolPage'
import Static from './pages/Static'
const nav = [['/', 'Home'], ['/#tools', 'AI Tools'], ['/#features', 'Features'], ['/about', 'About'], ['/contact', 'Contact']]
const NavLink = ({ to, children, onClick }: { to: string; children: string; onClick?: () => void }) => {
  const c = 'rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-ink'
  return to.includes('#') ? <a href={to} className={c} onClick={onClick}>{children}</a> : <Link to={to} className={c} onClick={onClick}>{children}</Link>
}
function Layout() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/70 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-400 text-white"><Sparkles size={16} aria-hidden /></span>CreatorKit AI</Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">{nav.map(([to, t]) => <NavLink key={t} to={to}>{t}</NavLink>)}</nav>
          <div className="flex items-center gap-2">
            <a href="/#tools" className="btn-primary hidden md:inline-flex">Get Started</a>
            <button className="btn-ghost !p-2 md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        {open && <nav className="flex flex-col border-t border-slate-200/60 bg-white px-4 py-3 md:hidden" aria-label="Mobile">{nav.map(([to, t]) => <NavLink key={t} to={to} onClick={() => setOpen(false)}>{t}</NavLink>)}<a href="/#tools" className="btn-primary mt-2">Get Started</a></nav>}
      </header>
      <main><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tools/:slug" element={<ToolPage />} />
        <Route path="/:page" element={<Static />} />
      </Routes></main>
      <footer className="mt-24 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} CreatorKit AI. Free tools for creators.</p>
          <div className="flex gap-5">{[['privacy', 'Privacy Policy'], ['terms', 'Terms'], ['about', 'About'], ['contact', 'Contact']].map(([p, t]) => <Link key={p} to={`/${p}`} className="hover:text-ink">{t}</Link>)}</div>
        </div>
      </footer>
    </>
  )
}
export default function App() { return <BrowserRouter><Layout /></BrowserRouter> }
