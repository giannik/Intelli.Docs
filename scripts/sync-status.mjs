// Says which pages are behind their English source in the private module repository.
//
//   node scripts/sync-status.mjs <path to a clone of the module repository>
//
// Each translated page names its source file and the source commit it was translated from in its front matter (`source`,
// `source_commit`). This lists, per page, the source commits since then. The clone needs enough history to reach those commits:
// `git fetch --depth=200 origin main` is usually plenty.

import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const moduleRepo = process.argv[2];

if (!moduleRepo) {
  console.error('Usage: node scripts/sync-status.mjs <path to a clone of the module repository>');
  process.exit(2);
}

const git = (...args) => execFileSync('git', ['-C', moduleRepo, ...args], {encoding: 'utf8'}).trim();

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return pages(path);
    }
    return /\.mdx?$/.test(name) ? [path] : [];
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
let behind = 0;

for (const page of pages(join(root, 'docs'))) {
  const {source, source_commit: sourceCommit} = frontMatter(readFileSync(page, 'utf8'));
  const rel = relative(root, page);
  if (!source || !sourceCommit) {
    console.log(`${rel}: no source in its front matter (written for the site only)`);
    continue;
  }
  let log;
  try {
    log = git('log', '--format=%h %ad %s', '--date=short', `${sourceCommit}..HEAD`, '--', source);
  } catch {
    console.log(`${rel}: ${sourceCommit.slice(0, 8)} is not in this clone; fetch more history`);
    behind++;
    continue;
  }
  if (log) {
    behind++;
    console.log(`${rel}: behind ${source} (translated from ${sourceCommit.slice(0, 8)}, source is at ${head.slice(0, 8)}):`);
    for (const line of log.split('\n')) {
      console.log(`    ${line}`);
    }
  } else {
    console.log(`${rel}: up to date with ${source}`);
  }
}

process.exit(behind > 0 ? 1 : 0);
