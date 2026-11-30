import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { academyStructuredData, publicPages, siteOrigin, socialImage } from '../src/data/siteSeo.ts';

export function siteSeo(): Plugin {
  let output: string;
  const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function head(title: string, description: string, canonical?: string) {
    return [
      `<title>${escape(title)}</title>`,
      `<meta name="description" content="${escape(description)}">`,
      canonical ? [
        `<link rel="canonical" href="${canonical}">`,
        '<meta property="og:type" content="website">',
        `<meta property="og:title" content="${escape(title)}">`,
        `<meta property="og:description" content="${escape(description)}">`,
        `<meta property="og:url" content="${canonical}">`,
        `<meta property="og:image" content="${socialImage}">`,
        '<meta name="twitter:card" content="summary_large_image">',
        `<script type="application/ld+json">${JSON.stringify(academyStructuredData)}</script>`,
      ].join('\n    ') : '<meta name="robots" content="noindex">',
    ].join('\n    ');
  }

  return {
    name: 'academy-site-seo',
    apply: 'build',
    configResolved(config) {
      output = path.resolve(config.root, config.build.outDir);
    },
    closeBundle(error) {
      if (error) return;
      const template = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
      const marker = /<!-- SEO:start -->[\s\S]*?<!-- SEO:end -->/;
      if (!marker.test(template)) throw new Error('Missing SEO template markers in index.html.');
      for (const {path: route, title, description} of Object.values(publicPages)) {
        const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
        fs.writeFileSync(path.join(output, file), template.replace(marker, head(title, description, siteOrigin + route)));
      }
      fs.writeFileSync(path.join(output, 'admin.html'), template.replace(marker, head('Academy Admin | Akshar Academy', 'Academy administration.')));
      const urls = Object.values(publicPages).map(page => `  <url><loc>${siteOrigin}${page.path}</loc></url>`).join('\n');
      fs.writeFileSync(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
      fs.writeFileSync(path.join(output, 'robots.txt'), `User-agent: *\nDisallow: /api/\nSitemap: ${siteOrigin}/sitemap.xml\n`);
    },
  };
}
