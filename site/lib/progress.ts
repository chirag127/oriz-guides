// Local-first reading progress. Keyed by stable guide id (`<hub>/<slug>`). Reading never needs a login.
// Pure functions over a plain object; storage.ts-style access lives in the small browser helpers at the bottom.
// Resetting a guide leaves a tombstone, so importing an older export cannot bring it back.

export const STORAGE_KEY = 'oriz.guides.progress.v1';

export interface QuizResult {
  readonly score: number;
  readonly total: number;
  readonly at: string;
}

export interface GuideProgress {
  /** ISO time the guide was marked read. */
  readonly read?: string;
  readonly quiz?: QuizResult;
  /** Indexes of ticked checklist items. */
  readonly checklist?: readonly number[];
  /** ISO time of the last change, used when two stores are merged. */
  readonly updated: string;
}

export interface ProgressStore {
  readonly v: 1;
  readonly guides: Readonly<Record<string, GuideProgress>>;
  /** Guide id to the ISO time it was reset. */
  readonly tombstones: Readonly<Record<string, string>>;
}

export function emptyStore(): ProgressStore {
  return { v: 1, guides: {}, tombstones: {} };
}

const ISO = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanGuide(raw: unknown): GuideProgress | null {
  if (!isRecord(raw) || typeof raw.updated !== 'string' || !ISO.test(raw.updated)) return null;
  const guide: { -readonly [K in keyof GuideProgress]: GuideProgress[K] } = { updated: raw.updated };
  if (typeof raw.read === 'string' && ISO.test(raw.read)) guide.read = raw.read;
  const q = raw.quiz;
  if (
    isRecord(q) &&
    Number.isInteger(q.score) &&
    Number.isInteger(q.total) &&
    typeof q.at === 'string' &&
    (q.total as number) > 0 &&
    (q.score as number) >= 0 &&
    (q.score as number) <= (q.total as number)
  ) {
    guide.quiz = { score: q.score as number, total: q.total as number, at: q.at };
  }
  if (Array.isArray(raw.checklist)) {
    guide.checklist = [
      ...new Set(raw.checklist.filter((n): n is number => Number.isInteger(n) && n >= 0)),
    ].sort((a, b) => a - b);
  }
  return guide;
}

/** Parses stored or imported JSON. Throws on anything that is not a progress store. */
export function parseStore(json: string): ProgressStore {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error('Progress file is not valid JSON.');
  }
  if (!isRecord(raw) || raw.v !== 1 || !isRecord(raw.guides))
    throw new Error('Progress file has the wrong format.');
  const guides: Record<string, GuideProgress> = {};
  for (const [id, value] of Object.entries(raw.guides)) {
    const guide = cleanGuide(value);
    if (guide && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) guides[id] = guide;
  }
  const tombstones: Record<string, string> = {};
  if (isRecord(raw.tombstones)) {
    for (const [id, at] of Object.entries(raw.tombstones)) {
      if (typeof at === 'string' && ISO.test(at)) tombstones[id] = at;
    }
  }
  return { v: 1, guides, tombstones };
}

export function exportStore(store: ProgressStore): string {
  return JSON.stringify(store, null, 2);
}

function touch(
  store: ProgressStore,
  id: string,
  now: string,
  change: (g: GuideProgress) => Partial<GuideProgress>,
): ProgressStore {
  const current = store.guides[id] ?? { updated: now };
  const next: GuideProgress = { ...current, ...change(current), updated: now };
  const tombstones = { ...store.tombstones };
  delete tombstones[id];
  return { ...store, guides: { ...store.guides, [id]: next }, tombstones };
}

export function markRead(store: ProgressStore, id: string, now: string): ProgressStore {
  return touch(store, id, now, () => ({ read: now }));
}

export function markUnread(store: ProgressStore, id: string, now: string): ProgressStore {
  return touch(store, id, now, (g) => {
    const { read: _read, ...rest } = g;
    return { ...rest, read: undefined };
  });
}

export function setQuiz(
  store: ProgressStore,
  id: string,
  score: number,
  total: number,
  now: string,
): ProgressStore {
  return touch(store, id, now, () => ({ quiz: { score, total, at: now } }));
}

export function setChecklist(
  store: ProgressStore,
  id: string,
  checked: readonly number[],
  now: string,
): ProgressStore {
  return touch(store, id, now, () => ({ checklist: [...new Set(checked)].sort((a, b) => a - b) }));
}

export function resetGuide(store: ProgressStore, id: string, now: string): ProgressStore {
  const guides = { ...store.guides };
  delete guides[id];
  return { ...store, guides, tombstones: { ...store.tombstones, [id]: now } };
}

/** Merges an import into the current store. For each guide the newer change wins; a newer tombstone removes it. */
export function mergeStores(current: ProgressStore, incoming: ProgressStore): ProgressStore {
  const ids = new Set([
    ...Object.keys(current.guides),
    ...Object.keys(incoming.guides),
    ...Object.keys(current.tombstones),
    ...Object.keys(incoming.tombstones),
  ]);
  const guides: Record<string, GuideProgress> = {};
  const tombstones: Record<string, string> = {};
  for (const id of ids) {
    const candidates = [current.guides[id], incoming.guides[id]].filter((g): g is GuideProgress => !!g);
    const best = candidates.sort((a, b) => b.updated.localeCompare(a.updated))[0];
    const tomb = [current.tombstones[id], incoming.tombstones[id]]
      .filter((t): t is string => !!t)
      .sort()
      .reverse()[0];
    if (tomb && (!best || tomb >= best.updated)) tombstones[id] = tomb;
    else if (best) guides[id] = best;
  }
  return { v: 1, guides, tombstones };
}

export function isRead(store: ProgressStore, id: string): boolean {
  return !!store.guides[id]?.read;
}

export function quizPassed(store: ProgressStore, id: string, passMark: number): boolean {
  const quiz = store.guides[id]?.quiz;
  return !!quiz && quiz.score >= passMark;
}

export interface Tally {
  readonly total: number;
  readonly read: number;
  readonly percent: number;
}

/** How many of the given guides are marked read. */
export function tally(store: ProgressStore, ids: readonly string[]): Tally {
  const read = ids.filter((id) => isRead(store, id)).length;
  return { total: ids.length, read, percent: ids.length === 0 ? 0 : Math.round((read / ids.length) * 100) };
}

/** The first guide in path order that is not read yet, or undefined when all are read. */
export function nextUp(store: ProgressStore, ids: readonly string[]): string | undefined {
  return ids.find((id) => !isRead(store, id));
}

// Browser helpers. Storage can be missing or throw (private window, blocked data), so every call is guarded.

export function loadStore(storage: Pick<Storage, 'getItem'> | undefined): ProgressStore {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    return raw ? parseStore(raw) : emptyStore();
  } catch {
    return emptyStore();
  }
}

export function saveStore(storage: Pick<Storage, 'setItem'> | undefined, store: ProgressStore): boolean {
  try {
    storage?.setItem(STORAGE_KEY, exportStore(store));
    return !!storage;
  } catch {
    return false;
  }
}
