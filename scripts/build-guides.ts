// Writes data/guides.json, the study data (key points, checklist, level, area) of every guide in the snapshot.
// Usage: node scripts/build-guides.ts [--check]
//   --check  compare with the committed file and exit 1 when it is out of date (writes nothing)
// Needs the hub submodules. Only posts listed in data/blog-feed.json are included, so drafts stay out.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertGuides } from '../site/lib/guides.ts';
import { GUIDES_FILE } from '../site/lib/guides-data.ts';
import { HUBS } from '../site/lib/hubs.ts';
import { getFeedItems } from '../site/lib/snapshot.ts';
import { toGuide } from './lib/guide-builder.ts';
import { readHubPosts, text } from './lib/hub-files.ts';

const root = process.cwd();
const check = process.argv.includes('--check');
const live = new Set(getFeedItems().map((i) => `${i.hub}/${i.slug}`));
const guides = [];
for (const hub of HUBS) {
  for (const post of readHubPosts(root, hub.slug)) {
    if (!live.has(`${post.hub}/${text(post.data?.slug)}`)) continue;
    guides.push(toGuide(post, hub.ymyl));
  }
}
guides.sort((a, b) => a.id.localeCompare(b.id));
const out = `${JSON.stringify(assertGuides(guides), null, 2)}\n`;
const file = resolve(root, GUIDES_FILE);
if (check) {
  const current = existsSync(file) ? readFileSync(file, 'utf8').replaceAll('\r\n', '\n') : '';
  if (current !== out) {
    console.error(`build-guides: ${GUIDES_FILE} is out of date. Run pnpm guides and commit it.`);
    process.exit(1);
  }
  console.log(`build-guides: ${GUIDES_FILE} is current (${guides.length} guides).`);
} else {
  writeFileSync(file, out, 'utf8');
  const quizzable = guides.filter((g) => g.summary.length >= 5).length;
  const withList = guides.filter((g) => g.checklist.length > 0).length;
  console.log(
    `build-guides: wrote ${guides.length} guides to ${GUIDES_FILE} (${quizzable} with 5+ key points, ${withList} with a checklist)`,
  );
}
