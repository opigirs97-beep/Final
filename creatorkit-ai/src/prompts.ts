// Shared by the UI (slugs) and the server (prompt building). Prompts live server-side so /api/generate can't be used as a free general-purpose LLM proxy.
type V = Record<string, string>
const T = 'Output only the results, no preamble. '
export const prompts: Record<string, (v: V) => string> = {
  'youtube-title-generator': v => `${T}Write 10 click-worthy but honest YouTube titles (under 70 characters each) for a video about: ${v.topic}. Tone: ${v.tone}. Number them.`,
  'youtube-description-generator': v => `${T}Write an SEO-optimized YouTube description for a video titled "${v.title}". Key points: ${v.points || 'n/a'}. Include a 2-line hook, a summary, a timestamps placeholder and a short call to action.`,
  'youtube-tags-generator': v => `${T}Give 20 YouTube tags for a video about: ${v.topic}. Mix broad and long-tail tags. Output one comma-separated line.`,
  'hashtag-generator': v => `${T}Give 20 relevant ${v.platform} hashtags for: ${v.topic}. Mix popular and niche. One line, space-separated.`,
  'thumbnail-idea-generator': v => `${T}Give 5 YouTube thumbnail concepts for: ${v.topic}. For each: layout, 3-5 word overlay text, colors and facial expression.`,
  'video-script-idea-generator': v => `${T}Write 5 video script outlines for: ${v.topic} (length: ${v.length}). For each: hook, 3-5 main beats and a closing call to action.`,
  'instagram-caption-generator': v => `${T}Write 5 Instagram captions for: ${v.topic}. Tone: ${v.tone}. Use emojis sparingly and end with a call to action.`,
  'content-idea-generator': v => `${T}Give 15 original content ideas for a ${v.niche} creator on ${v.platform}. One line each, with a short reason it works.`,
}
