// Says what the site is behind on, against the private module repository. The weekly sync (SYNC.md) starts here.
//
//   node scripts/sync-status.mjs <path to a clone of the module repository>                  report only
//   node scripts/sync-status.mjs <path to a clone of the module repository> --write-videos   also update src/data/videos.json
//
// It reports three things:
//
// 1. Pages behind their source. Each translated page names its source file and the source commit it was translated from in its
//    front matter (`source`, `source_commit`); this lists, per page, the source commits since then. The clone needs enough
//    history to reach those commits: `git fetch --depth=300 origin main` is usually plenty.
// 2. Manuals not on the site: a module's user-manual.md or technical-guide.md that no page names as its source. The sync never
//    publishes a new page on its own; a person decides.
// 3. Videos: each video's metadata in the module repository (docs/modules/<module>/videos/<slug>/video.json) against
//    src/data/videos.json. A video's YouTube id goes on the site only while its privacyStatus is public or unlisted; a private
//    video has none, so the page says it is coming. Titles are the videos' own Greek titles. --write-videos makes these changes.
//
// Exit code: 0 when the site is up to date, 1 when there is something to sync, 2 on a usage error.

import {execFileSync} from 'node:child_process';
import {existsSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const writeVideos = args.includes('--write-videos');
const moduleRepo = args.find((arg) => !arg.startsWith('--'));

if (!moduleRepo) {
  console.error('Usage: node scripts/sync-status.mjs <path to a clone of the module repository> [--write-videos]');
  process.exit(2);
}

const git = (...gitArgs) => execFileSync('git', ['-C', moduleRepo, ...gitArgs], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
const posix = (path) => path.split(sep).join('/');
const MANUALS = ['user-manual.md', 'technical-guide.md'];
const EMBEDDABLE = new Set(['public', 'unlisted']);

function files(dir, test) {
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return files(path, test);
    }
    return test(name) ? [path] : [];
  });
}

function frontMatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const result = {};
  for (const line of match ? match[1].split(/\r?\n/) : []) {
    const pair = /^(\w+):\s*['"]?(.*?)['"]?\s*$/.exec(line);
    if (pair) {
      result[pair[1]] = pair[2];
    }
  }
  return result;
}

const head = git('rev-parse', 'HEAD');
let todo = 0;

// 1. Pages behind their source.
console.log(`Module repository at ${head.slice(0, 8)} (${head}).\n\nPages:`);
const sources = new Set();
for (const page of files(join(root, 'docs'), (name) => /\.mdx?$/.test(name))) {
  const {source, source_commit: sourceCommit} = frontMatter(readFileSync(page, 'utf8'));
  const rel = posix(relative(root, page));
  if (!source || !sourceCommit) {
    console.log(`  ${rel}: no source in its front matter (written for the site only)`);
    continue;
  }
  sources.add(source);
  let log;
  try {
    log = git('log', '--format=%h %ad %s', '--date=short', `${sourceCommit}..HEAD`, '--', source);
  } catch {
    console.log(`  ${rel}: ${sourceCommit.slice(0, 8)} is not in this clone; fetch more history`);
    todo++;
    continue;
  }
  if (log) {
    todo++;
    console.log(`  ${rel}: BEHIND ${source} (translated from ${sourceCommit.slice(0, 8)}):`);
    for (const line of log.split('\n')) {
      console.log(`      ${line}`);
    }
  } else {
    console.log(`  ${rel}: up to date`);
  }
}

// 2. Manuals with no page.
const modulesDir = join(moduleRepo, 'docs', 'modules');
const unmapped = existsSync(modulesDir)
  ? readdirSync(modulesDir)
      .filter((name) => statSync(join(modulesDir, name)).isDirectory())
      .flatMap((module) => MANUALS.map((manual) => `docs/modules/${module}/${manual}`))
      .filter((source) => existsSync(join(moduleRepo, source)) && !sources.has(source))
  : [];
console.log('\nManuals not on the site (a person decides whether to add them):');
console.log(unmapped.length ? unmapped.map((source) => `  ${source}`).join('\n') : '  none');
todo += unmapped.length;

// 3. Videos.
const videosFile = join(root, 'src', 'data', 'videos.json');
const site = JSON.parse(readFileSync(videosFile, 'utf8'));
const changes = [];
for (const meta of files(modulesDir, (name) => name === 'video.json')) {
  const slug = posix(relative(modulesDir, meta)).split('/').at(-2);
  let video;
  try {
    video = JSON.parse(readFileSync(meta, 'utf8'));
  } catch (error) {
    console.error(`  ${slug}: unreadable video.json (${error.message})`);
    continue;
  }
  const youtubeId = EMBEDDABLE.has(video.privacyStatus) && video.youtube?.id ? video.youtube.id : null;
  const entry = site[slug];
  if (!entry) {
    changes.push(`  ${slug}: new video «${video.title}»${youtubeId ? `, ${video.privacyStatus}` : ''}`);
    site[slug] = {title: video.title, youtubeId};
    continue;
  }
  if (video.title && entry.title !== video.title) {
    changes.push(`  ${slug}: title «${entry.title}» → «${video.title}»`);
    entry.title = video.title;
  }
  if (entry.youtubeId !== youtubeId) {
    changes.push(
      youtubeId
        ? `  ${slug}: now ${video.privacyStatus}, embed ${youtubeId}`
        : `  ${slug}: now ${video.privacyStatus ?? 'without a YouTube id'}, stop embedding`,
    );
    entry.youtubeId = youtubeId;
  }
}
console.log('\nVideos:');
console.log(changes.length ? changes.join('\n') : '  up to date');
todo += changes.length;

if (changes.length && writeVideos) {
  const {_comment: comment, ...entries} = site;
  const lines = Object.entries(entries).map(([slug, entry]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(entry).replace(/,"/g, ', "').replace(/":/g, '": ')}`);
  writeFileSync(videosFile, `{\n  "_comment": ${JSON.stringify(comment)},\n${lines.join(',\n')}\n}\n`);
  console.log(`  written to ${posix(relative(root, videosFile))}`);
}

console.log(todo ? `\n${todo} thing(s) to sync.` : '\nThe site is up to date.');
process.exit(todo ? 1 : 0);
