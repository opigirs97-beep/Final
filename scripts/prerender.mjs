// Writes real HTML per route so crawlers that skip JavaScript can read the site.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const SITE = 'https://final-phi-lilac.vercel.app'
const HOME = 'CreatorKit AI — Free AI Tools for Content Creators'
const DESC = 'Free AI toolkit for YouTubers, Instagram creators and bloggers: titles, descriptions, tags, hashtags, thumbnails, scripts and captions.'
const tools = [...readFileSync('src/tools.ts', 'utf8').matchAll(/slug: '([^']+)', name: '([^']+)', blurb: '([^']+)'/g)].map(([, slug, name, blurb]) => ({ slug, name, blurb }))
const base = readFileSync('dist/index.html', 'utf8')
const links = `<ul>${tools.map(t => `<li><a href="/tools/${t.slug}">${t.name}</a>: ${t.blurb}</li>`).join('')}</ul>`
function page(path, title, desc, body, type) {
  const url = SITE + path
  const ld = { '@context': 'https://schema.org', '@type': type, name: title, url, description: desc, ...(type === 'WebApplication' && { applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }) }
  const head = `<link rel="canonical" href="${url}"/><meta property="og:type" content="website"/><meta property="og:site_name" content="CreatorKit AI"/><meta property="og:title" content="${title}"/><meta property="og:description" content="${desc}"/><meta property="og:url" content="${url}"/><meta name="twitter:card" content="summary"/><script type="application/ld+json">${JSON.stringify(ld)}</script>`
  const html = base.replace(/<title>.*?<\/title>/, `<title>${title}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`).replace('</head>', `${head}</head>`).replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  mkdirSync('dist' + path, { recursive: true })
  writeFileSync(`dist${path.replace(/\/$/, '')}/index.html`, html)
}
page('/', HOME, DESC, `<h1>CreatorKit AI</h1><p>${DESC} Free to use, no sign-up.</p>${links}`, 'WebApplication')
for (const t of tools) page(`/tools/${t.slug}`, `${t.name} — Free | CreatorKit AI`, `${t.blurb} Free, no sign-up required.`, `<h1>${t.name}</h1><p>${t.blurb} Free, no sign-up required.</p><p><a href="/">All tools</a></p>`, 'WebApplication')
for (const [p, n] of [['about', 'About'], ['contact', 'Contact'], ['privacy', 'Privacy Policy'], ['terms', 'Terms']]) page(`/${p}`, `${n} | CreatorKit AI`, `${n} — CreatorKit AI, free AI tools for content creators.`, '', 'WebPage')
writeFileSync('dist/llms.txt', `# CreatorKit AI\n\n> ${DESC} Free to use, no sign-up.\n\n## Tools\n\n${tools.map(t => `- [${t.name}](${SITE}/tools/${t.slug}): ${t.blurb}`).join('\n')}\n`)
console.log(`prerendered ${tools.length} tool pages`)
