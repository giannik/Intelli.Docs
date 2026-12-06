# The weekly sync

The manuals are written in English in the private module repository and change as the modules do. Once a week a Claude
scheduled task reads what changed there and opens a pull request here with the same change in Greek. **Nothing reaches the site
until a person merges that pull request.** This file is the runbook the scheduled task follows; a person can follow it too.

[PUBLISHING.md](PUBLISHING.md) holds the rules (what the source is, how the Greek is written, what is never published). This file
holds the steps.

## When it runs

| | |
| --- | --- |
| **Schedule** | every Monday at 06:41, Athens time |
| **Where** | a Claude scheduled task named «Weekly docs site sync», in the owner's claude.ai account; each run is a fresh cloud session |
| **Reads** | the module repository's `main`: the manuals and the videos' metadata. It never writes there |
| **Writes** | a branch and a pull request in this repository. It never pushes to `main` |
| **When nothing changed** | no branch, no pull request; the run ends with one line saying so |

**Run it now:** open the scheduled task in claude.ai and choose to run it, or ask Claude in the project for a sync.
**Pause or stop it:** pause or delete the scheduled task in claude.ai. Nothing in this repository needs to change.

## What a run does

### 1. Set up

- A clone of this repository at `origin/main`, and a clone of the module repository at its `main` with enough history to reach
  every page's `source_commit` (`git fetch --depth=300 origin main`).
- `npm ci`.
- **Is a sync pull request already open?** (an open pull request whose title starts with «Sync the manuals»). If so, check out its
  branch, merge `origin/main` into it, and add to it: one open sync at a time. Otherwise branch `sync/manuals-<YYYY-MM-DD>` from
  `main`.

### 2. Find what changed

```bash
node scripts/sync-status.mjs <module repository clone>
```

It lists the pages behind their source (with the source commits since), the manuals that no page publishes yet, and the videos
whose title or visibility changed. Exit code 0 means the pages and the video list are up to date; a re-recorded video's captions
can still have changed, so run `node scripts/video-pages.mjs <module repository clone>` (step 5) too. If that changes nothing
either (`git status` is clean), the site is up to date: **stop here**.

### 3. The pages

For each page behind its source:

1. Read the change: `git -C <module repository> log -p <source_commit>..HEAD -- <source>`.
2. Make the same change in the Greek page, following [PUBLISHING.md §2 and §3](PUBLISHING.md). In short:
   - **Labels** come from the module repository's label tool, never translated by hand:
     `python -I tools/doc-labels.py <source>` gives each «label»'s Greek, and `--table` gives the appendix. A label the tool
     cannot find stays in English inside «», and the pull request lists it.
   - **Keep the source's chapter numbers**, and **never rename an existing heading id** (`{/* #id */}`): links depend on them. A
     new heading gets a new English id.
   - **Leave out** everything in PUBLISHING.md §3: ids, links into private repositories, the engineering record, code paths,
     infrastructure, the pilot, the video pipeline, internal process, people and data, credentials.
   - The technical guides are **public editions**: a new section about architecture, tests or operations stays out.
3. Set the page's `source_commit` to the module repository's commit (all 40 characters).

A page the source deletes or renames: say so in the pull request and leave the page as it is; a person decides.

### 4. Manuals not on the site

A new module's manual, or a manual no page publishes yet, is **not** added by the sync. The pull request lists it under «Not on
the site yet»; if there is nothing else to sync, open (or update) one issue titled «Manuals not on the site yet» instead.

### 5. The videos

```bash
node scripts/sync-status.mjs <module repository clone> --write-videos
```

It updates `src/data/videos.json` from each video's metadata: the Greek title, and the YouTube id **only while the video is
public or unlisted**. A video made private again loses its id, and its page goes back to saying the video is coming. A new video
slug that no page shows yet: the pull request names the chapter it belongs to (the video's metadata says which manual sections),
and the page gets its `<Video slug="…" />` there.

Then the video pages, every run:

```bash
node scripts/video-pages.mjs <module repository clone>
```

It rewrites, for every video the site shows (public or unlisted), its page `docs/<module>/videos/<slug>.mdx` (summary, embed,
the guide chapters it belongs to, the narration as a transcript under one heading per chapter, from the video's captions), each
module's video library (`docs/<module>/videos/index.mdx`), and `src/data/video-chapters.json` (the chapters each embed lists). It
removes the pages of videos the site no longer shows. With no change to the videos it changes nothing, and with no video shown
there are no video pages at all. **The files are generated: never edit them.** Say in the pull request which video pages were
added, changed or removed.

If it fails, or `npm run check` (step 6) flags a generated video page, do **not** edit the page and do not weaken the check:
restore the generated files (`git checkout -- docs/*/videos src/data/video-chapters.json`, and delete any new
`docs/<module>/videos/` folder), finish the rest of the sync without them, and say in the pull request which video and which rule,
so a person fixes the video's captions or metadata in the module repository.

### 6. Check

```bash
npm run check    # the public check, then a build that fails on a broken link or anchor
```

Fix the page until it passes. **Never** weaken `scripts/check-public.mjs` or remove a denylist line to get it to pass: if the
check flags something the source needs, leave it out and say so in the pull request. Then read your own diff once more against
PUBLISHING.md §3, for what a machine cannot check: names (even invented ones that look real), the pilot, internal process.

### 7. The pull request

Commit, push the branch and open a pull request (or update the open one):

- **Title:** `Sync the manuals to <short sha>`, the module repository's commit.
- **Body:**
  - **What changed, per page**, in a sentence or two each, and the videos that changed.
  - **Left out under §3**, and why.
  - **Labels without a Greek translation**, if any.
  - **Not on the site yet**, if any.
  - **Checks:** that `npm run check` passes.
- Assign it to the repository's owner.

The «Validate the site» workflow runs the same checks on the pull request. Merging to `main` publishes the site.

### If the run cannot finish

When a check fails and the fix is not clear, or the source looks half-written (a chapter in the middle of a rewrite), open the pull
request as a **draft** with what is done and a list of what is left. Never merge, and never push to `main`.
