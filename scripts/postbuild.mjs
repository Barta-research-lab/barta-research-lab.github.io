// Runs after `vite build`. GitHub Pages only serves real files, so routes like /events
// would otherwise return "404 Not Found" to search engines. This writes a copy of
// index.html for each route (with its own title, description and canonical URL),
// plus 404.html so any unknown URL still loads the app.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://barta-research-lab.github.io';

const pages = [
    {
        path: '/events/',
        title: 'Events | BARTA Research Lab',
        description: 'Workshops, seminars and other events organized by BARTA Research Lab at IIT, University of Dhaka, including our workshop on building a small language model from scratch.',
    },
];

const html = await readFile('dist/index.html', 'utf8');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const page of pages) {
    const url = SITE + page.path;
    const title = escape(page.title);
    const description = escape(page.description);
    const out = html
        .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
        .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${description}"`)
        .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${title}"`)
        .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
        .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`);

    const dir = 'dist' + page.path;
    await mkdir(dir, { recursive: true });
    await writeFile(dir + 'index.html', out);
    console.log(`postbuild: wrote ${dir}index.html`);
}

// Unknown URLs: load the app but tell search engines not to index the error page.
await writeFile('dist/404.html', html.replace('content="index, follow"', 'content="noindex"'));
console.log('postbuild: wrote dist/404.html');
