import { copyFileSync, cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const out = '_site';
rmSync(out, { recursive: true, force: true });
cpSync('gallery', out, { recursive: true });
const experiments = [];
for (const folder of readdirSync('experiments', { withFileTypes: true })) {
  if (!folder.isDirectory() || folder.name.startsWith('.')) continue;
  const slug = folder.name;
  const dir = 'experiments/' + slug;
  assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  const meta = JSON.parse(readFileSync(dir + '/experiment.json', 'utf8'));
  for (const key of ['title', 'description', 'date', 'screenshot']) {
    assert(typeof meta[key] === 'string' && meta[key].trim(), dir + ' needs ' + key);
  }
  assert.match(meta.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(meta.screenshot, /^[\w-]+\.(webp|png|jpe?g)$/i);
  assert(existsSync(dir + '/' + meta.screenshot), dir + ' is missing ' + meta.screenshot);

  let source = dir + '/site';
  if (existsSync(dir + '/package.json')) {
    const options = { cwd: dir, stdio: 'inherit' };
    execFileSync('npm', ['ci'], options);
    execFileSync('npm', ['run', 'build'], options);
    source = dir + '/dist';
  }
  assert(existsSync(source + '/index.html'), 'Missing ' + source + '/index.html');
  cpSync(source, out + '/' + slug, { recursive: true });
  const image = slug + '-' + meta.screenshot;
  copyFileSync(dir + '/' + meta.screenshot, out + '/' + image);
  experiments.push({ ...meta, slug, image });
}

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
function card({ title, description, slug, image, technology }, index) {
  return `<li>
    <a class="experiment" href="./${slug}/">
      <img src="./${image}" alt="" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}>
      <div class="caption">
        <h2>${escapeHtml(title)} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></h2>
        ${technology ? '<span>' + escapeHtml(technology) + '</span>' : ''}
      </div>
      <p>${escapeHtml(description)}</p>
    </a>
  </li>`;
}
experiments.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const template = readFileSync('gallery/index.html', 'utf8');
writeFileSync(out + '/index.html', template.replace('<!-- experiments -->', () => experiments.map(card).join('\n')));
console.log('Built ' + experiments.length + ' experiments in ' + out);
