// Migration report: how far each hub's migration.json has come and whether every target post exists.

import { type MigrationItem, targetHub } from './hub-files.ts';
import { parseOldUrl } from './redirects.ts';

export interface HubMigration {
  readonly hub: string;
  readonly total: number;
  readonly byStatus: Readonly<Record<string, number>>;
  /** Old URLs by kind: oriz.in zone paths, off-zone hosts, none. */
  readonly onZone: number;
  readonly offZone: number;
  readonly noUrl: number;
  /** migrated or merged items whose new_slug is not a post in its target hub (`hub/slug` when another hub). */
  readonly missingTargets: readonly string[];
}

export function hubMigration(
  hub: string,
  items: readonly MigrationItem[],
  slugsByHub: ReadonlyMap<string, ReadonlySet<string>>,
): HubMigration {
  const byStatus: Record<string, number> = {};
  let onZone = 0;
  let offZone = 0;
  let noUrl = 0;
  const missing = new Set<string>();
  for (const item of items) {
    const status = item.status ?? 'unknown';
    byStatus[status] = (byStatus[status] ?? 0) + 1;
    const old = parseOldUrl(item.old_url_guess);
    if (old.kind === 'path') onZone += 1;
    else if (old.kind === 'off-zone') offZone += 1;
    else if (old.kind === 'none') noUrl += 1;
    const owner = targetHub(item, hub);
    if (
      (status === 'migrated' || status === 'merged') &&
      item.new_slug &&
      !slugsByHub.get(owner)?.has(item.new_slug)
    ) {
      missing.add(owner === hub ? item.new_slug : `${owner}/${item.new_slug}`);
    }
  }
  return { hub, total: items.length, byStatus, onZone, offZone, noUrl, missingTargets: [...missing].sort() };
}

const STATUSES = ['migrated', 'merged', 'pending', 'skipped'] as const;

export function reportMarkdown(rows: readonly HubMigration[]): string {
  const head = `| Hub | Items | ${STATUSES.join(' | ')} | other | oriz.in URL | off-zone URL | no URL | missing targets |`;
  const sep = `|${' --- |'.repeat(STATUSES.length + 8)}`;
  const sum = (pick: (r: HubMigration) => number) => rows.reduce((n, r) => n + pick(r), 0);
  const other = (r: HubMigration) =>
    Object.entries(r.byStatus)
      .filter(([s]) => !(STATUSES as readonly string[]).includes(s))
      .reduce((n, [, v]) => n + v, 0);
  const body = rows.map(
    (r) =>
      `| ${r.hub} | ${r.total} | ${STATUSES.map((s) => r.byStatus[s] ?? 0).join(' | ')} | ${other(r)} | ${r.onZone} | ${r.offZone} | ${r.noUrl} | ${r.missingTargets.length} |`,
  );
  const total = `| **all** | ${sum((r) => r.total)} | ${STATUSES.map((s) => sum((r) => r.byStatus[s] ?? 0)).join(' | ')} | ${sum(other)} | ${sum((r) => r.onZone)} | ${sum((r) => r.offZone)} | ${sum((r) => r.noUrl)} | ${sum((r) => r.missingTargets.length)} |`;
  const missing = rows.flatMap((r) => r.missingTargets.map((s) => `- ${r.hub}: \`${s}\``));
  return [
    head,
    sep,
    ...body,
    total,
    '',
    missing.length > 0 ? `Missing targets (${missing.length}):` : 'Missing targets: none.',
    ...missing,
    '',
  ].join('\n');
}
