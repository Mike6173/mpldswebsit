import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { marked } from 'marked'

// Markdown content engine: drop a file in content/blog/<slug>.md and it becomes
// /blog/<slug> with Article + FAQPage schema, a blog index card and a sitemap entry.
//
// Frontmatter:
//   title, excerpt, category, date (YYYY-MM-DD), readTime?, keyword?,
//   service? (money page path to link, e.g. /services/home-inspection),
//   faq?: [{ q, a }], updated? (YYYY-MM-DD, last real content edit)

export interface MarkdownPost {
  slug: string
  title: string
  excerpt: string
  category: string
  categoryColor: string
  date: string
  isoDate: string
  updatedIso?: string
  readTime: string
  keyword?: string
  service?: string
  faq: { q: string; a: string }[]
  html: string
}

const DIR = path.join(process.cwd(), 'content', 'blog')

const CATEGORY_COLORS: Record<string, string> = {}

function wordsToReadTime(text: string) {
  return `${Math.max(3, Math.round(text.split(/\s+/).length / 220))} min read`
}

export function getMarkdownPosts(): MarkdownPost[] {
  if (!fs.existsSync(DIR)) return []
  return fs
    .readdirSync(DIR)
    .filter(f => f.endsWith('.md'))
    .map(file => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), 'utf-8'))
      const toIso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d))
      const iso = toIso(data.date)
      return {
        slug: file.replace(/\.md$/, ''),
        title: String(data.title),
        excerpt: String(data.excerpt),
        category: String(data.category ?? 'Websites'),
        categoryColor: CATEGORY_COLORS[String(data.category)] ?? '',
        isoDate: iso,
        updatedIso: data.updated ? toIso(data.updated) : undefined,
        date: new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: data.readTime ? String(data.readTime) : wordsToReadTime(content),
        keyword: data.keyword ? String(data.keyword) : undefined,
        service: data.service ? String(data.service) : undefined,
        faq: Array.isArray(data.faq) ? data.faq.map((f: { q: string; a: string }) => ({ q: String(f.q), a: String(f.a) })) : [],
        html: marked.parse(content, { async: false }) as string,
      }
    })
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate))
}
