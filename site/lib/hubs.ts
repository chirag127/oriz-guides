// The 16 Oriz blog hubs. Each hub is its own repo (chirag127/oriz-blog-<slug>), checked out at
// hubs/oriz-blog-<slug>/ and served by its own assets-only Worker at oriz.in/blog/<slug>/.
// Keep this list in step with HUBS in oriz-in/lib/site.ts (same slugs, same order).

export interface Hub {
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  /** "Your money or your life" topic: primary sources, last-checked dates and a disclaimer on every post. */
  readonly ymyl: boolean;
}

export const ORIGIN = 'https://oriz.in';

export const HUBS: readonly Hub[] = [
  {
    slug: 'invest',
    name: 'Investing',
    summary: 'Mutual funds, stocks, gold, bonds and financial planning.',
    ymyl: true,
  },
  {
    slug: 'tax',
    name: 'Tax',
    summary: 'Income tax under the 2025 Act, capital gains, TDS, ITR and NRI tax.',
    ymyl: true,
  },
  {
    slug: 'banking',
    name: 'Banking',
    summary: 'Accounts, deposits, credit cards, credit scores, UPI and insurance.',
    ymyl: true,
  },
  {
    slug: 'careers',
    name: 'Careers',
    summary: 'Salary and CTC, job search, offers, workplace rights and growth.',
    ymyl: false,
  },
  {
    slug: 'business',
    name: 'Business',
    summary: 'GST for sellers, setup and compliance, selling online and creators.',
    ymyl: false,
  },
  {
    slug: 'tech',
    name: 'Tech',
    summary: 'Phones, computers, privacy and security, scams and smart buying.',
    ymyl: false,
  },
  {
    slug: 'ai',
    name: 'AI',
    summary: 'AI assistants, coding agents, local AI, prompts, media and pricing.',
    ymyl: false,
  },
  {
    slug: 'gov',
    name: 'Government and law',
    summary: 'IDs and documents, schemes, consumer rights, RTI and NRI life.',
    ymyl: true,
  },
  {
    slug: 'learn',
    name: 'Learning',
    summary: 'Exams, study skills, science and space, books and reading.',
    ymyl: false,
  },
  {
    slug: 'health',
    name: 'Health',
    summary: 'Healthcare access and costs, mental health, nutrition and fitness.',
    ymyl: true,
  },
  {
    slug: 'family',
    name: 'Family',
    summary: 'Family money, pregnancy and babies, kids, marriage and senior care.',
    ymyl: false,
  },
  {
    slug: 'home',
    name: 'Home and land',
    summary: 'Buying and renting, land records, home improvement, farming and climate.',
    ymyl: false,
  },
  {
    slug: 'food',
    name: 'Food',
    summary: 'Technique, Indian regional cooking, labels and safety, kitchen gear.',
    ymyl: false,
  },
  {
    slug: 'travel',
    name: 'Travel and vehicles',
    summary: 'Cars, driving, India travel, international trips and travel rewards.',
    ymyl: false,
  },
  {
    slug: 'style',
    name: 'Style',
    summary: 'Clothing and fit, skincare, hair, grooming, jewellery and shopping.',
    ymyl: false,
  },
  {
    slug: 'leisure',
    name: 'Leisure',
    summary: 'Movies and TV, music, games, photography and collecting.',
    ymyl: false,
  },
];

/** The 10 tool apps, for the shared sidebar. Same names and paths as APPS in oriz-in/lib/site.ts. */
export const APPS: readonly { readonly name: string; readonly href: string }[] = [
  { name: 'Documents', href: '/pdf/' },
  { name: 'Images', href: '/images/' },
  { name: 'Text', href: '/text/' },
  { name: 'Developer tools', href: '/dev-tools/' },
  { name: 'Money', href: '/money/' },
  { name: 'Markets', href: '/markets/' },
  { name: 'Cards', href: '/cards/' },
  { name: 'Learning', href: '/learning/' },
  { name: 'Design', href: '/design/' },
  { name: 'Play', href: '/play/' },
];

export const HUB_SLUGS: readonly string[] = HUBS.map((hub) => hub.slug);

const HUB_SET = new Set(HUB_SLUGS);

export function isHubSlug(value: string): boolean {
  return HUB_SET.has(value);
}

/** Repository and folder name of a hub: `oriz-blog-<slug>`. */
export function hubRepo(slug: string): string {
  return `oriz-blog-${slug}`;
}

export function hubHref(slug: string): string {
  return `/blog/${slug}/`;
}

/** Post URL inside a hub Worker (the hub is served with basePath /blog/<hub>). */
export function postHref(hub: string, slug: string): string {
  return `/blog/${hub}/${slug}/`;
}

export function absoluteUrl(path: string): string {
  return new URL(path.startsWith('/') ? path : `/${path}`, ORIGIN).href;
}

/** Lowercase words joined by hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
