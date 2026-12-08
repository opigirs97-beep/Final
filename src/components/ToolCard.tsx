import { Link } from 'react-router-dom'
import type { Tool } from '../tools'
export default function ToolCard({ t }: { t: Tool }) {
  const I = t.icon
  return (
    <Link to={`/tools/${t.slug}`} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <span className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-100 to-sky-100 text-indigo-600"><I size={20} aria-hidden /></span>
      <h3 className="font-semibold">{t.name}</h3>
      <p className="mt-1 text-sm text-slate-500">{t.blurb}</p>
    </Link>
  )
}
