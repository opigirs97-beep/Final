import { Link, useParams } from 'react-router-dom'
import { useSEO } from '../lib'
const pages: Record<string, [string, string]> = {
  about: ['About CreatorKit AI', 'CreatorKit AI is a free toolkit that helps YouTubers, Instagram creators and bloggers brainstorm titles, descriptions, tags, hashtags, thumbnails, scripts and captions faster. Every core tool is free and needs no account.'],
  contact: ['Contact', 'Questions, feedback or tool requests? Email hello@yourdomain.com.'],
  privacy: ['Privacy Policy', 'You do not need an account to use the free tools. Text you enter is sent to our AI provider only to generate your results. Favorites and recent tools are stored in your own browser. Replace this placeholder with a policy reviewed for your jurisdiction before launch.'],
  terms: ['Terms of Service', 'Use CreatorKit AI lawfully. Generated content is a starting point, so review it before publishing. The service is provided as is, without warranties. Replace this placeholder with terms reviewed for your jurisdiction before launch.'],
}
export default function Static() {
  const { page = '' } = useParams()
  const p = pages[page]
  useSEO(p ? `${p[0]} | CreatorKit AI` : 'Page not found | CreatorKit AI', p ? p[1].slice(0, 150) : 'This page does not exist.')
  return (
    <section className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{p ? p[0] : 'Page not found'}</h1>
      <p className="mt-4 leading-relaxed text-slate-600">{p ? p[1] : 'The page you are looking for does not exist.'}</p>
      <Link to="/" className="btn-ghost mt-8">Back to home</Link>
    </section>
  )
}
