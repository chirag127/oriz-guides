// Next.js 16 static export writes RSC segment prefetch files as nested folders
// (__next._index/__PAGE__.txt). Flatten them so a static host serves dotted names.
import { existsSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(process.cwd(), 'site', 'out');
if (!existsSync(out)) {
  console.error('Missing site/out/. Run next build site first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

console.log(`postbuild-site: flattened ${flattenSegments(out)} RSC segment files.`);
