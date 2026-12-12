import { mkdirSync, writeFileSync } from 'node:fs';

const slug = process.argv[2];
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '')) {
  throw new Error('Use npm run new -- my-experiment');
}

const dir = 'experiments/' + slug;
mkdirSync(dir);
mkdirSync(dir + '/site');
const title = slug[0].toUpperCase() + slug.slice(1).replaceAll('-', ' ');
const metadata = {
  title,
  description: '',
  date: new Date().toISOString().slice(0, 10),
  technology: '',
  screenshot: 'screenshot.png'
};
writeFileSync(dir + '/experiment.json', JSON.stringify(metadata, null, 2) + '\n');
writeFileSync(dir + '/site/index.html', `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<a href="../">Back to experiments</a>
<h1>${title}</h1>
</html>
`);
console.log(`Edit ${dir}/site/, complete experiment.json and add ${dir}/screenshot.png.`);
