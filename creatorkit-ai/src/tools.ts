import { Clapperboard, FileText, Hash, Image, Instagram, Lightbulb, Tags, Youtube, type LucideIcon } from 'lucide-react'
export type Field = { name: string; label: string; placeholder?: string; long?: boolean; optional?: boolean; options?: string[] }
export type Tool = { slug: string; name: string; blurb: string; category: string; icon: LucideIcon; fields: Field[] }
const topic: Field = { name: 'topic', label: 'Topic', placeholder: 'e.g. 5 morning habits that doubled my productivity' }
const tone: Field = { name: 'tone', label: 'Tone', options: ['Engaging', 'Professional', 'Funny', 'Inspiring'] }
export const categories = [['YouTube', 'Titles, descriptions, tags and thumbnails'], ['Social', 'Captions and hashtags'], ['Ideas', 'Scripts and content planning']]
export const tools: Tool[] = [
  { slug: 'youtube-title-generator', name: 'YouTube Title Generator', blurb: 'Click-worthy titles that still feel honest.', category: 'YouTube', icon: Youtube, fields: [topic, tone] },
  { slug: 'youtube-description-generator', name: 'YouTube SEO Description Generator', blurb: 'Search-friendly descriptions with a strong hook.', category: 'YouTube', icon: FileText, fields: [{ name: 'title', label: 'Video title', placeholder: 'e.g. How I edit videos 3x faster' }, { name: 'points', label: 'Key points', placeholder: 'Main topics covered (optional)', long: true, optional: true }] },
  { slug: 'youtube-tags-generator', name: 'YouTube Tags Generator', blurb: 'Broad and long-tail tags for better discovery.', category: 'YouTube', icon: Tags, fields: [topic] },
  { slug: 'hashtag-generator', name: 'Hashtag Generator', blurb: 'Popular and niche hashtags for any platform.', category: 'Social', icon: Hash, fields: [topic, { name: 'platform', label: 'Platform', options: ['Instagram', 'YouTube', 'TikTok', 'X'] }] },
  { slug: 'thumbnail-idea-generator', name: 'Thumbnail Idea Generator', blurb: 'Visual concepts with overlay text and colors.', category: 'YouTube', icon: Image, fields: [topic] },
  { slug: 'video-script-idea-generator', name: 'Video Script Idea Generator', blurb: 'Outlines with a hook, key beats and a call to action.', category: 'Ideas', icon: Clapperboard, fields: [topic, { name: 'length', label: 'Video length', options: ['Under 1 minute', '5 minutes', '8 minutes', '15 minutes'] }] },
  { slug: 'instagram-caption-generator', name: 'Instagram Caption Generator', blurb: 'Captions that sound like you.', category: 'Social', icon: Instagram, fields: [topic, tone] },
  { slug: 'content-idea-generator', name: 'AI Content Idea Generator', blurb: 'Fresh ideas for your niche, never stuck again.', category: 'Ideas', icon: Lightbulb, fields: [{ name: 'niche', label: 'Your niche', placeholder: 'e.g. budget travel, fitness, gaming' }, { name: 'platform', label: 'Platform', options: ['YouTube', 'Instagram', 'Blog', 'TikTok'] }] },
]
