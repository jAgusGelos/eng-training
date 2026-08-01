#!/usr/bin/env node
/**
 * Renders one still per narration beat with Remotion.
 *
 * The video is 4+ hours of essentially static "lecture notes", so rendering
 * ~1,400 stills and letting ffmpeg hold each one for the exact length of its
 * narration is orders of magnitude cheaper than rendering ~500,000 frames —
 * and it means a single fixed slide can be re-rendered on its own.
 *
 * Usage: node scripts/render-stills.mjs [--only javascript] [--browsers 5] [--force]
 */

import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO = path.join(ROOT, 'video');
const CONTENT = path.join(ROOT, 'content');
const STILLS = path.join(ROOT, 'out', 'stills');

const args = process.argv.slice(2);
const argOf = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const only = argOf('--only', null);
const browserCount = Number(argOf('--browsers', 5));
const force = args.includes('--force');

const build = JSON.parse(fs.readFileSync(path.join(CONTENT, 'build.json'), 'utf8'));

/** Content lookup: build.json holds timings, the topic parts hold the copy. */
const questionsFor = (topic) => {
  const out = [];
  for (const part of topic.parts) {
    const f = path.join(CONTENT, `${part}.json`);
    if (fs.existsSync(f)) out.push(...JSON.parse(fs.readFileSync(f, 'utf8')).questions);
  }
  return new Map(out.map((q) => [q.id, q]));
};

console.log('Bundling Remotion project…');
const t0 = Date.now();
const serveUrl = await bundle({
  entryPoint: path.join(VIDEO, 'src', 'index.ts'),
  publicDir: path.join(VIDEO, 'public'),
  onProgress: (p) => process.stdout.write(`\r  webpack ${p}%   `),
});
console.log(`\rBundled in ${((Date.now() - t0) / 1000).toFixed(1)}s        `);

const slideComp = await selectComposition({serveUrl, id: 'Slide', inputProps: {}});
const cardComp = await selectComposition({serveUrl, id: 'TopicCard', inputProps: {}});

const browsers = await Promise.all(
  Array.from({length: browserCount}, () =>
    openBrowser('chrome', {chromiumOptions: {gl: 'angle-egl'}}),
  ),
);
console.log(`Opened ${browsers.length} browsers\n`);

/** Build the flat job list: every still we need across every topic. */
const jobs = [];
for (const topic of build.topics) {
  if (only && topic.slug !== only) continue;
  const copy = questionsFor(topic);
  const dir = path.join(STILLS, topic.slug);
  fs.mkdirSync(dir, {recursive: true});

  jobs.push({
    kind: 'card',
    out: path.join(dir, '_card.png'),
    props: {
      topic: {slug: topic.slug, title: topic.title, accent: topic.accent},
      count: topic.questions.length,
      minutes: Math.round(topic.duration / 60),
    },
  });

  for (const built of topic.questions) {
    const q = copy.get(built.id);
    if (!q) {
      console.warn(`  ! no copy for ${built.id}`);
      continue;
    }
    built.segments.forEach((seg, i) => {
      jobs.push({
        kind: 'slide',
        out: path.join(dir, `${built.id}-${String(i).padStart(2, '0')}.png`),
        props: {
          q,
          topic: {slug: topic.slug, title: topic.title, accent: topic.accent},
          total: topic.questions.length,
          stage: {kind: seg.kind, index: seg.index},
        },
      });
    });
  }
}

const todo = jobs.filter((j) => force || !fs.existsSync(j.out));
console.log(`${jobs.length} stills total — ${todo.length} to render\n`);

let done = 0;
const started = Date.now();
const queue = todo.slice();

const worker = async (browser) => {
  for (;;) {
    const job = queue.shift();
    if (!job) return;
    // renderStill serializes `composition.props` — `inputProps` alone is only
    // used for metadata resolution, so the per-still copy must go here.
    const base = job.kind === 'card' ? cardComp : slideComp;
    await renderStill({
      composition: {...base, props: job.props},
      serveUrl,
      output: job.out,
      inputProps: job.props,
      imageFormat: 'png',
      puppeteerInstance: browser,
    });
    done++;
    if (done % 10 === 0 || done === todo.length) {
      const rate = done / ((Date.now() - started) / 1000);
      const eta = (todo.length - done) / rate;
      process.stdout.write(
        `\r  ${done}/${todo.length}  ${rate.toFixed(1)}/s  eta ${Math.round(eta)}s      `,
      );
    }
  }
};

await Promise.all(browsers.map((b) => worker(b)));
await Promise.all(browsers.map((b) => b.close({silent: true})));

console.log(`\n\nDone in ${((Date.now() - started) / 1000).toFixed(1)}s`);
