export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = String(config.public.siteUrl || 'https://daily.thauba.com').replace(/\/$/, '')
  const now = new Date().toISOString().split('T')[0]

  const urls = [
    { loc: `${siteUrl}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${siteUrl}/read`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${siteUrl}/dhikr`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${siteUrl}/plan`, changefreq: 'monthly', priority: '0.7' },
    { loc: `${siteUrl}/prayer`, changefreq: 'daily', priority: '0.8' },
    { loc: `${siteUrl}/ml`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${siteUrl}/ml/read`, changefreq: 'weekly', priority: '0.8' },
    { loc: `${siteUrl}/ml/dhikr`, changefreq: 'weekly', priority: '0.8' },
    { loc: `${siteUrl}/ml/plan`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${siteUrl}/ml/prayer`, changefreq: 'daily', priority: '0.7' },
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=86400')
  return xml
})
