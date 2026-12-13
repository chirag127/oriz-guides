// Minimal Cloudflare account Lists API client (Bulk Redirect lists). It never creates or deletes a list.
import type { FetchLike, RedirectItem } from './redirects.ts';

const API = 'https://api.cloudflare.com/client/v4';

interface Envelope<T> {
  readonly success: boolean;
  readonly errors?: readonly { readonly message?: string }[];
  readonly result: T;
  readonly result_info?: { readonly cursors?: { readonly after?: string } };
}

export interface ListInfo {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly num_items: number;
}

export class CloudflareLists {
  // Plain fields, not parameter properties: Node runs this file with type stripping only.
  private readonly accountId: string;
  private readonly token: string;
  private readonly fetchImpl: FetchLike;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(
    accountId: string,
    token: string,
    fetchImpl: FetchLike = fetch,
    sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
  ) {
    this.accountId = accountId;
    this.token = token;
    this.fetchImpl = fetchImpl;
    this.sleep = sleep;
  }

  private async call<T>(path: string, init: RequestInit = {}): Promise<Envelope<T>> {
    const response = await this.fetchImpl(`${API}/accounts/${this.accountId}${path}`, {
      ...init,
      headers: { authorization: `Bearer ${this.token}`, 'content-type': 'application/json' },
      signal: AbortSignal.timeout(60_000),
    });
    const body = (await response.json()) as Envelope<T>;
    if (!response.ok || !body.success) {
      const message = body.errors?.map((e) => e.message).join('; ') || `HTTP ${response.status}`;
      throw new Error(`Cloudflare ${init.method ?? 'GET'} ${path}: ${message}`);
    }
    return body;
  }

  /** The existing redirect list with this name. Throws when it is missing: this tool never creates lists. */
  async findList(name: string): Promise<ListInfo> {
    const { result } = await this.call<ListInfo[]>('/rules/lists');
    const list = result.find((l) => l.name === name);
    if (!list) throw new Error(`No list named "${name}" in this account. Create it in the dashboard first.`);
    if (list.kind !== 'redirect')
      throw new Error(`List "${name}" is a ${list.kind} list, not a redirect list.`);
    return list;
  }

  async listItems(listId: string): Promise<RedirectItem[]> {
    const items: RedirectItem[] = [];
    let cursor: string | undefined;
    do {
      const query = `per_page=500${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
      const page = await this.call<RedirectItem[]>(`/rules/lists/${listId}/items?${query}`);
      for (const item of page.result) items.push({ redirect: item.redirect });
      cursor = page.result_info?.cursors?.after;
    } while (cursor);
    return items;
  }

  /** Replaces every item in the list (one bulk operation) and returns the operation id. */
  async replaceItems(listId: string, items: readonly RedirectItem[]): Promise<string> {
    const { result } = await this.call<{ operation_id: string }>(`/rules/lists/${listId}/items`, {
      method: 'PUT',
      body: JSON.stringify(items),
    });
    return result.operation_id;
  }

  async waitForOperation(operationId: string, timeoutMs = 300_000, intervalMs = 3_000): Promise<void> {
    const started = Date.now();
    for (;;) {
      const { result } = await this.call<{ status: string; error?: string }>(
        `/rules/lists/bulk_operations/${operationId}`,
      );
      if (result.status === 'completed') return;
      if (result.status === 'failed')
        throw new Error(`Bulk operation ${operationId} failed: ${result.error}`);
      if (Date.now() - started > timeoutMs)
        throw new Error(`Bulk operation ${operationId} still ${result.status}`);
      await this.sleep(intervalMs);
    }
  }
}
