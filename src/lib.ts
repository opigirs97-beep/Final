import { useEffect, useState } from 'react'
const read = (k: string): string[] => { try { return JSON.parse(localStorage.getItem(k) || '[]') } catch { return [] } }
export function useList(k: string) {
  const [l, set] = useState(() => read(k))
  const save = (n: string[]) => { set(n); try { localStorage.setItem(k, JSON.stringify(n)) } catch { /* storage unavailable */ } }
  return [l, save] as const
}
export function useSEO(title: string, desc: string) {
  useEffect(() => {
    document.title = title
    let m = document.querySelector('meta[name="description"]')
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'description'); document.head.appendChild(m) }
    m.setAttribute('content', desc)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', 'https://final-phi-lilac.vercel.app' + location.pathname)
  }, [title, desc])
}
