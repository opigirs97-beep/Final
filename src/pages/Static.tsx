import { Link, useParams } from 'react-router-dom'
import { useSEO } from '../lib'
const EMAIL = 'opigirs97@gmail.com'
const withLink = (t: string) => t.split(EMAIL).flatMap((s, i, a) => i < a.length - 1 ? [s, <a key={i} href={`mailto:${EMAIL}`} className="text-indigo-600 underline">{EMAIL}</a>] : [s])
type Page = { title: string; sections: [string, string][] }
const updated = 'Last updated: December 10, 2026'
const pages: Record<string, Page> = {
  about: { title: 'About CreatorKit AI', sections: [['', 'CreatorKit AI is a free toolkit that helps YouTubers, Instagram creators and bloggers brainstorm titles, descriptions, tags, hashtags, thumbnails, scripts and captions faster. Every core tool is free and needs no account.']] },
  contact: { title: 'Contact', sections: [['', `Questions, feedback, tool requests or privacy requests? Email us at ${EMAIL}. We aim to reply within a few days.`]] },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['', updated],
      ['Overview', 'CreatorKit AI (“we”, “us”) provides free AI writing tools for content creators. This policy explains what information is handled when you use this website.'],
      ['What you enter into the tools', 'You do not need an account, and we do not ask for your name or email to use the tools. The text you type into a tool is sent to our AI provider, Cloudflare Workers AI, only to generate your results. We do not save that text in our own database. Please do not enter passwords, financial details or other sensitive personal information.'],
      ['Information stored in your browser', 'Your favorite tools and recently used tools are saved in your own browser (local storage). This stays on your device, and you can clear it at any time in your browser settings.'],
      ['Cookies and advertising', 'We may show ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this and other websites. Google’s use of advertising cookies enables it and its partners to serve ads to you based on your visit to our site and/or other sites on the Internet. You can opt out of personalized advertising by visiting Google Ads Settings at adssettings.google.com, or opt out of some third-party vendors’ use of cookies for personalized advertising at www.aboutads.info. Where required by law, such as in the EEA and UK, we ask for your consent before using cookies for personalized ads.'],
      ['Hosting and server logs', 'This website is hosted on Vercel. Like most hosts, Vercel may automatically collect technical information such as IP address, browser type and pages requested, for security and to keep the service running.'],
      ['Children', 'CreatorKit AI is not directed to children under 13, and we do not knowingly collect personal information from children.'],
      ['Changes to this policy', 'We may update this policy from time to time. The date at the top shows when it was last changed.'],
      ['Contact', `Questions or requests about your information? Email ${EMAIL}.`],
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      ['', updated],
      ['Using the service', 'CreatorKit AI is free to use. By using it you agree to use it lawfully and not to misuse it, for example by attempting to overload it, scrape it automatically or generate harmful, illegal or deceptive content.'],
      ['AI-generated content', 'Results are produced by AI and may be inaccurate, repetitive or unsuitable. They are a starting point: review and edit everything before you publish it. You are responsible for the content you publish and for following the rules of the platforms you publish on.'],
      ['Availability', 'We do not guarantee that the tools will always be available. Tools may pause or stop working, for example when our AI usage limits are reached, and may change or be removed at any time.'],
      ['No warranties and limitation of liability', 'The service is provided “as is”, without warranties of any kind. To the extent permitted by law, we are not liable for any loss or damage arising from your use of the service or from content it generates.'],
      ['Changes', 'We may update these terms from time to time. Continued use of the site after a change means you accept the updated terms.'],
      ['Contact', `Questions about these terms? Email ${EMAIL}.`],
    ],
  },
}
export default function Static() {
  const { page = '' } = useParams()
  const p = pages[page]
  useSEO(p ? `${p.title} | CreatorKit AI` : 'Page not found | CreatorKit AI', p ? p.sections[p.sections.length > 1 ? 1 : 0][1].slice(0, 150) : 'This page does not exist.')
  return (
    <section className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{p ? p.title : 'Page not found'}</h1>
      {p ? p.sections.map(([h, t], i) => (
        <div key={i} className="mt-5">
          {h && <h2 className="text-lg font-semibold">{h}</h2>}
          <p className={`leading-relaxed ${h ? 'mt-1' : ''} text-slate-600`}>{withLink(t)}</p>
        </div>
      )) : <p className="mt-4 leading-relaxed text-slate-600">The page you are looking for does not exist.</p>}
      <Link to="/" className="btn-ghost mt-8">Back to home</Link>
    </section>
  )
}
