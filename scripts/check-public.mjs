// Guards what this public repository publishes. The manuals are translated from a private repository, so this check fails the
// build when a page carries something that belongs only there: internal decision and work ids, links into private repositories,
// the private engineering record, personal data, credentials, or a term from the denylist.
//
// Run with `npm run check:public`. The rules are explained in PUBLISHING.md.
//
// The denylist (scripts/denylist.sha256) holds SHA-256 hashes, never the terms, so the list itself reveals nothing. Add a term with
//   node scripts/check-public.mjs --hash "the term"
// and append the printed line to scripts/denylist.sha256.

import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const normalize = (term) => term.normalize('NFC').toLocaleLowerCase('el');
const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

if (process.argv[2] === '--hash') {
  const term = process.argv.slice(3).join(' ');
  if (!term) {
    console.error('Usage: node scripts/check-public.mjs --hash "term"');
    process.exit(2);
  }
  console.log(sha256(normalize(term)));
  process.exit(0);
}

// What the site publishes: every rule applies.
const SITE_PATHS = ['docs', 'src', 'static', 'i18n', 'docusaurus.config.js', 'sidebars.js'];
// The repository's own files, public too: personal data, credentials and the denylist apply; they may name the private
// sources, since they explain how the site is made.
const REPO_PATHS = ['README.md', 'PUBLISHING.md', 'SYNC.md', 'scripts', '.github'];

const TEXT = /\.(md|mdx|js|jsx|mjs|ts|tsx|json|css|scss|ya?ml|txt|svg|html)$/i;

const SITE_RULES = [
  ['a decision id (D-…)', /\bD-[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d+[a-z]?\b/],
  ['a follow-up or ruling id (FU-…, V-n)', /\b(?:FU-[A-Z]+-\d+|V-\d+)\b/],
  ['a slice or use-case id (FS-n, UC-n, XX/2a)', /\b(?:FS-\d+[a-z0-9]*|UC-\d+|RL\d+|[A-Z][A-Z0-9]{1,6}\/\d+[a-z0-9-]*)\b/],
  ['a link into a private repository', /github\.com\/giannik\/(?!Intelli\.Docs\b)/i],
  ['the private engineering record', /\b(?:admin[- ]guide|SPEC-[\w-]+|RUNBOOK-[\w-]+|ASSESSMENT-[\w-]+|developer agent|storyboard|Scenes\.cs|doc-labels|\w+\.po)\b/i],
  ['a code path in the private repository', /\b(?:OrchardCoreDevelopment|Localization\/el|test\/Intelli\.)/],
  ['a host or port', /\blocalhost\b|\b127\.0\.0\.1\b|:\d{4,5}\/|\bhttps?:\/\/[^\s)]*\.(?:local|lan|internal)\b/i],
];

const SHARED_RULES = [
  ['a 9-digit number (ΑΦΜ?)', /(?<![\d.,])\d{9}(?![\d.,])/],
  ['a 10-digit number (phone?)', /(?<![\d.,])\d{10}(?![\d.,])/],
  ['an 11-digit number (ΑΜΚΑ?)', /(?<![\d.,])\d{11}(?![\d.,])/],
  ['an IBAN', /\bGR\d{2}\s?\d{4}\s?\d{4}/i],
  ['an e-mail address', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
  ['an IP address', /\b(?:\d{1,3}\.){3}\d{1,3}\b/],
  ['a credential', /\b(?:api[_-]?key|secret|token|password|passwd|κωδικός)\s*[:=]\s*(?:["'][^\s"']{8,}["']|[A-Za-z0-9+/=_-]{16,})/i],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

// A page's `source_commit` is a 40-character commit hash, whose digits can look like an ΑΦΜ or a phone number. That one line,
// exactly that shape, skips the rules; the denylist still applies.
const SOURCE_COMMIT = /^source_commit:\s*['"]?[0-9a-f]{40}['"]?\s*$/;

// The denylist is a list of hashes, and this script holds the patterns themselves.
const SKIP_FILES = new Set([join('scripts', 'denylist.sha256'), join('scripts', 'check-public.mjs')]);

const denylist = new Set(
  readFileSync(join(root, 'scripts', 'denylist.sha256'), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*/, '').trim())
    .filter(Boolean),
);

const TOKEN = /[\p{L}\p{N}](?:[\p{L}\p{N}._-]*[\p{L}\p{N}])?/gu;

function deniedTerms(line) {
  const found = [];
  for (const match of line.matchAll(TOKEN)) {
    const token = normalize(match[0]);
    const parts = new Set([token, ...token.split(/[._-]+/)]);
    for (const part of parts) {
      if (part && denylist.has(sha256(part))) {
        found.push(match.index);
      }
    }
  }
  return found;
}

function walk(path) {
  let stat;
  try {
    stat = statSync(path);
  } catch {
    return [];
  }
  if (stat.isDirectory()) {
    return readdirSync(path).flatMap((name) => (name === 'node_modules' ? [] : walk(join(path, name))));
  }
  return TEXT.test(path) || path.endsWith('.sha256') ? [path] : [];
}

const problems = [];

function scan(paths, rules) {
  for (const file of paths.flatMap((p) => walk(join(root, p)))) {
    const rel = relative(root, file);
    if (SKIP_FILES.has(rel)) {
      continue;
    }
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const [what, pattern] of SOURCE_COMMIT.test(line) ? [] : rules) {
        const match = pattern.exec(line);
        if (match) {
          problems.push(`${rel.split(sep).join('/')}:${index + 1}: ${what}: "${match[0]}"`);
        }
      }
      if (deniedTerms(line).length > 0) {
        problems.push(`${rel.split(sep).join('/')}:${index + 1}: a term from the denylist (see PUBLISHING.md)`);
      }
    });
  }
}

scan(SITE_PATHS, [...SITE_RULES, ...SHARED_RULES]);
scan(REPO_PATHS, SHARED_RULES);

if (problems.length > 0) {
  console.error(`check-public: ${problems.length} problem(s). Nothing here may be published as it stands:\n`);
  for (const problem of problems) {
    console.error(`  ${problem}`);
  }
  console.error('\nFix the page (PUBLISHING.md says what is published and what is not).');
  process.exit(1);
}

console.log(`check-public: OK (${denylist.size} denylisted terms, ${SITE_RULES.length + SHARED_RULES.length} rules).`);
