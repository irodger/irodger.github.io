import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import nunjucks from 'nunjucks';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'site-src');
const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(source), {
  autoescape: true, throwOnUndefined: true,
});
const args = process.argv.slice(2);
if (args.length > 1 || (args[0] !== undefined && args[0] !== '--check')) {
  throw new Error('Usage: node scripts/build-pages.mjs [--check]');
}
const check = args[0] === '--check';
const folder = join(source, 'pages');
const templates = (await readdir(folder, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name.endsWith('.njk'))
  .map(entry => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/')).sort();
if (!templates.length) throw new Error('No project templates found');
const pages = templates.map(template => {
  if (!/^(?:projects\/)?[a-z][a-z0-9-]*\/index\.njk$/.test(template)) {
    throw new Error('Invalid project template path: ' + template);
  }
  const route = template.replace(/\.njk$/, '.html');
  const templateName = 'pages/' + template;
  const html = env.render(templateName, {
    home: '../'.repeat(route.split('/').length - 1),
    source: 'site-src/' + templateName,
    analyticsProject: route.split('/').at(-2),
  }).replace(/[ \t]+$/gm, '').trimEnd() + '\n';
  return { route, output: resolve(root, route), html };
});

const stale = [];
for (const { route, output, html } of pages) {
  const prior = await readFile(output, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return '';
  });
  if (prior.replace(/\r\n/g, '\n') === html) continue;
  if (check) stale.push(route);
  else {
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html, 'utf8');
  }
}
if (stale.length) {
  console.error('Пересоберите страницы: npm run build:pages\n' + stale.join('\n'));
  process.exitCode = 1;
} else {
  console.log((check ? 'Проверено страниц: ' : 'Собрано страниц: ') + pages.length);
}
