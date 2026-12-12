// Reading-check quiz. Each guide gets 5 questions built from its own points. The wrong options are points
// taken from other guides in the same area, so the quiz is the same on every build. No Node APIs.

export const QUIZ_SIZE = 5;
export const PASS_MARK = 4;

export interface QuizQuestion {
  readonly prompt: string;
  readonly options: readonly string[];
  /** Index of the correct option. */
  readonly answer: number;
}

export interface PoolFact {
  readonly id: string;
  readonly fact: string;
}

/** FNV-1a, 32 bit. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 seeded random generator. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROMPTS = [
  'Which of these points comes from this guide?',
  'Which statement does this guide make?',
  'Which of these is something this guide tells you?',
  'Pick the point that is in this guide.',
  'Which of these did you read in this guide?',
];

/**
 * Builds the quiz for one guide, or returns null when the guide has fewer than 5 points or the pool has too
 * few other points to make 3 wrong options.
 */
export function buildQuiz(
  id: string,
  facts: readonly string[],
  pool: readonly PoolFact[],
): QuizQuestion[] | null {
  const own = [...new Set(facts)];
  if (own.length < QUIZ_SIZE) return null;
  const ownSet = new Set(own);
  const others = pool.filter((p) => p.id !== id && !ownSet.has(p.fact));
  if (new Set(others.map((o) => o.fact)).size < 3) return null;
  const random = rng(hash(id));
  const used = new Set<string>();
  const quiz: QuizQuestion[] = [];
  for (let i = 0; i < QUIZ_SIZE; i++) {
    const correct = own[i] as string;
    const wrong: string[] = [];
    let guard = 0;
    while (wrong.length < 3 && guard++ < 400) {
      const pick = (others[Math.floor(random() * others.length)] as PoolFact).fact;
      if (!wrong.includes(pick) && !used.has(pick)) wrong.push(pick);
    }
    if (wrong.length < 3) {
      for (const o of others) {
        if (wrong.length === 3) break;
        if (!wrong.includes(o.fact)) wrong.push(o.fact);
      }
    }
    if (wrong.length < 3) return null;
    for (const w of wrong) used.add(w);
    const options = [correct, ...wrong];
    for (let j = options.length - 1; j > 0; j--) {
      const k = Math.floor(random() * (j + 1));
      [options[j], options[k]] = [options[k] as string, options[j] as string];
    }
    quiz.push({ prompt: PROMPTS[i] as string, options, answer: options.indexOf(correct) });
  }
  return quiz;
}

export function scoreQuiz(quiz: readonly QuizQuestion[], picks: readonly (number | null)[]): number {
  return quiz.reduce((sum, q, i) => sum + (picks[i] === q.answer ? 1 : 0), 0);
}
