// Migration report across the 16 hubs: item counts by status, old URL kinds, and migrated or merged items
// whose new_slug is not a post in its target hub (the item's `hub` or `owner_hub`, else the listing hub).
// Usage: node scripts/migration-report.ts [--json]   (exit 1 when a target post is missing)
import { HUBS } from '../site/lib/hubs.ts';
import { readHubPosts, readMigration, text } from './lib/hub-files.ts';
import { hubMigration, reportMarkdown } from './lib/migration.ts';

const root = process.cwd();
const slugsByHub = new Map(
  HUBS.map(({ slug }) => [slug, new Set(readHubPosts(root, slug).map((p) => text(p.data?.slug)))]),
);
const rows = HUBS.map(({ slug }) => hubMigration(slug, readMigration(root, slug), slugsByHub));

if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 2));
else console.log(reportMarkdown(rows));

if (rows.some((r) => r.missingTargets.length > 0)) process.exit(1);
