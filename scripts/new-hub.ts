// Starts a new hub folder at hubs/oriz-blog-<slug>/ from an existing hub's layout, without its content.
// Usage: node scripts/new-hub.ts <slug> [--from tech] [--apply]
//   default  dry run: lists the files it would write and the replacements, writes nothing
//   --apply  writes the folder (it must not exist yet)
// It does not create the GitHub repo, a Worker or a route. After --apply: edit lib/taxonomy.ts, lib/site.ts,
// AGENTS.md and okf/index.md for the new topic, create chirag127/oriz-blog-<slug>, push it, then replace the folder
// with `git submodule add` (see README.md, "Add a hub").
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { HUB_SLUGS, hubRepo } from '../site/lib/hubs.ts';
import { hubDir } from './lib/hub-files.ts';
import { EMPTY_MIGRATION, isTemplateFile, isTextFile, retarget, validateNewSlug } from './lib/new-hub.ts';

const argv = process.argv.slice(2);
const apply = argv.includes('--apply');
const fromIndex = argv.indexOf('--from');
const from = fromIndex >= 0 ? (argv[fromIndex + 1] ?? '') : 'tech';
const slug = argv.find((a, i) => !a.startsWith('--') && (fromIndex < 0 || i !== fromIndex + 1)) ?? '';
const root = process.cwd();

const invalid = validateNewSlug(slug, HUB_SLUGS);
if (invalid) {
  console.error(`new-hub: ${invalid}. Usage: node scripts/new-hub.ts <slug> [--from tech] [--apply]`);
  process.exit(1);
}
const source = hubDir(root, from);
const target = hubDir(root, slug);
if (!existsSync(join(source, 'package.json'))) {
  console.error(`new-hub: template hub ${hubRepo(from)} is not checked out at ${source}.`);
  process.exit(1);
}
if (existsSync(target)) {
  console.error(`new-hub: ${target} already exists.`);
  process.exit(1);
}

const files = execFileSync('git', ['-C', source, 'ls-files'], { encoding: 'utf8' })
  .split(/\r?\n/)
  .filter((f) => f && isTemplateFile(f));
const today = new Date().toISOString().slice(0, 10);
console.log(
  `new-hub: ${hubRepo(slug)} from ${hubRepo(from)}: ${files.length} files, plus content/.gitkeep and an empty migration.json.`,
);
console.log(
  `  replaces oriz-blog-${from} -> oriz-blog-${slug}, /blog/${from} -> /blog/${slug}, hub literal '${from}' -> '${slug}'`,
);
for (const f of files) console.log(`  ${f}`);

if (!apply) {
  console.log('Dry run: nothing written. Re-run with --apply to write the folder.');
} else {
  for (const rel of files) {
    const out = join(target, rel);
    mkdirSync(dirname(out), { recursive: true });
    const bytes = readFileSync(join(source, rel));
    writeFileSync(out, isTextFile(rel) ? retarget(bytes.toString('utf8'), from, slug) : bytes);
  }
  mkdirSync(join(target, 'content'), { recursive: true });
  writeFileSync(join(target, 'content', '.gitkeep'), '');
  writeFileSync(join(target, 'migration.json'), EMPTY_MIGRATION(slug, today));
  console.log(
    `Wrote ${target}. Next: edit its taxonomy, site facts and notes, then follow README.md "Add a hub".`,
  );
}
