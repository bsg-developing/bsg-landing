/** Static data of the home page blocks. Texts live in i18n under `home.*`. */

/**
 * One block of a section's text column, rendered by SectionBlocksComponent. Keys are relative to
 * the section's i18n prefix (home.services.<key>, home.analysis).
 * - lead: the opening paragraph; text: an ordinary paragraph
 * - subhead: a heading over the list that follows (h3)
 * - list: points; `boxed` frames them as a set of rules (what the agent never does)
 * - takeaway: the paragraph the section leads to, marked with the accent rule
 * - note: a small aside under the takeaway
 * - next: the next step, in bold
 * - term: duration line with a link to the service page
 * - actions: button to the contact form, plus "Learn more" when `more` is set
 */
export type SectionBlock =
  | {kind: 'lead' | 'text' | 'subhead' | 'takeaway' | 'note' | 'next'; key: string}
  | {kind: 'list'; keys: string[]; boxed?: boolean}
  | {kind: 'term'; key: string; link: string}
  | {kind: 'actions'; cta: string; more?: boolean; primary?: boolean};

/**
 * Directions of work, in page order. Each one is its own section `#dir-<key>` with its texts under
 * home.services.<key> (analysis: home.analysis); `demo` names the illustration next to the text,
 * `slug` the service page behind "Learn more", `blocks` what the text column is made of.
 * Business analysis and MVP have their own sections but are listed in the first-screen overview,
 * so they are here too.
 */
export interface Direction {
  key: 'docs' | 'data' | 'catalog' | 'agents' | 'analysis' | 'mvp';
  slug: string;
  demo?: 'doc' | 'ask' | 'catalog' | 'agent';
  blocks: SectionBlock[];
}

const CTA: SectionBlock = {kind: 'actions', cta: 'cta', more: true};

export const DIRECTIONS: Direction[] = [
  {
    key: 'docs', slug: '1c-automation', demo: 'doc',
    blocks: [{kind: 'lead', key: 'pain'}, {kind: 'text', key: 'do'}, {kind: 'text', key: 'get'}, {kind: 'next', key: 'next'}, CTA],
  },
  {
    key: 'data', slug: '1c-automation', demo: 'ask',
    blocks: [{kind: 'lead', key: 'pain'}, {kind: 'text', key: 'do'}, {kind: 'text', key: 'get'}, {kind: 'next', key: 'next'}, CTA],
  },
  {
    key: 'catalog', slug: 'ai-solutions', demo: 'catalog',
    blocks: [
      {kind: 'lead', key: 'pain'}, {kind: 'subhead', key: 'ptsTitle'}, {kind: 'list', keys: ['p1', 'p2', 'p3']},
      {kind: 'takeaway', key: 'get'}, {kind: 'next', key: 'next'}, CTA,
    ],
  },
  {
    key: 'agents', slug: 'ai-solutions', demo: 'agent',
    blocks: [
      {kind: 'lead', key: 'pain'}, {kind: 'subhead', key: 'ptsTitle'}, {kind: 'list', keys: ['p1', 'p2', 'p3', 'p4'], boxed: true},
      {kind: 'takeaway', key: 'get'}, {kind: 'note', key: 'saving'}, CTA,
    ],
  },
  {
    key: 'analysis', slug: 'analytics-and-audit',
    blocks: [
      {kind: 'subhead', key: 'doTitle'}, {kind: 'text', key: 'how'}, {kind: 'takeaway', key: 'gets'},
      {kind: 'term', key: 'term', link: 'more'}, {kind: 'actions', cta: 'cta', primary: true},
    ],
  },
  {
    key: 'mvp', slug: 'website-development',
    blocks: [{kind: 'lead', key: 'pain'}, {kind: 'text', key: 'do'}, CTA],
  },
];

/** Directions shown as text + illustration sections (analysis and MVP have their own blocks). */
export const DEMO_DIRECTIONS = DIRECTIONS.filter(d => !!d.demo);
export const ANALYSIS = DIRECTIONS.find(d => d.key === 'analysis')!;
export const MVP = DIRECTIONS.find(d => d.key === 'mvp')!;

/** "Also:" line under the directions */
export const ALSO_LINKS: {key: string; slug: string}[] = [
  {key: 'oneC', slug: '1c-automation'},
  {key: 'integrations', slug: 'integrations-and-automation'},
  {key: 'devops', slug: 'devops-and-infrastructure'},
];

/** Typical objections, answered on the page: home.objections.<key>.q / .a */
export const OBJECTIONS = ['ai', 'accounting', 'specific', 'tried'];

/** Timeline steps: home.process.<key>.title / .text, and .when only where the step has a stated duration. */
export const PROCESS_STEPS: {key: string; when: boolean}[] = [
  {key: 's1', when: true},
  {key: 's2', when: false},
  {key: 's3', when: true},
  {key: 's4', when: true},
];
export const BUILD_GATES = ['r1', 'r2', 'r3', 'r4', 'r5'];

/** Technologies grouped by purpose; the group key is the i18n key under home.stack.groups. */
export const STACK_GROUPS: {key: string; items: string[]}[] = [
  {key: 'backend', items: ['Java', 'Spring', '.NET', 'RabbitMQ', 'Redis']},
  {key: 'web', items: ['Angular', 'Flutter']},
  {key: 'infra', items: ['Docker', 'Kubernetes']},
  {key: 'ai', items: ['OpenAI', 'Gemini']},
  {key: 'erp', items: ['1C']},
];

/**
 * Product card from the public Secret Room storefront (texts as published there, RU and RO).
 * The product photo is not used: it belongs to the manufacturer, the demo draws a stand-in.
 */
export const SR_CARD = {
  article: '27017454',
  scent: 'Rich Honey',
  texts: [
    {
      lang: 'ru',
      title: 'Скраб для тела Classic Rich Honey',
      text: 'Сладкий аромат, напоминающий десерт, и текстура с сахарными кристаллами делают этот скраб настоящим удовольствием для кожи.',
    },
    {
      lang: 'ro',
      title: 'Scrub de corp Classic Rich Honey',
      text: 'Aroma dulce, asemănătoare unui desert, și textura cu cristale de zahăr fac din acest scrub o adevărată plăcere pentru piele.',
    },
  ],
};

/** Nodes of the sample process map in the business analysis block. */
/** `tag` marks a manual bottleneck and names the i18n key of the fix shown next to it */
export const ANALYSIS_MAP: {node: string; tag?: string}[] = [
  {node: 'n1'},
  {node: 'n2', tag: 't2'},
  {node: 'n3'},
  {node: 'n4', tag: 't4'},
  {node: 'n5', tag: 't5'},
];

/** Sample data of the illustrative "question to your data" screen: gross margin by month, % */
export const DEMO_CHART: {month: string; value: number}[] = [
  {month: 'm1', value: 27.8},
  {month: 'm2', value: 28.4},
  {month: 'm3', value: 30.1},
  {month: 'm4', value: 28.9},
  {month: 'm5', value: 29.3},
  {month: 'm6', value: 31.4},
];

export interface ClientLogo {
  name: string;
  /** CSS class with size and image */
  cls: string;
  /** mono logos are painted with the theme colour through a mask, full ones are greyscaled */
  mono: boolean;
}

export const CLIENT_LOGOS: ClientLogo[] = [
  {name: 'Vitra', cls: 'lg-vitra', mono: true},
  {name: 'Crafti', cls: 'lg-crafti', mono: true},
  {name: 'Geo Solutions Group', cls: 'lg-gsg', mono: true},
  {name: 'Puma Moldova', cls: 'lg-puma', mono: true},
  {name: 'Sport Spirit', cls: 'lg-sport', mono: true},
  {name: 'JLC', cls: 'lg-jlc', mono: false},
  {name: 'Jucarenia', cls: 'lg-jucarenia', mono: true},
  {name: 'Copanca', cls: 'lg-copanca', mono: false},
  {name: 'Secret Room', cls: 'lg-sroom', mono: true},
];

/** Counters from the previous version of the site, shown as static "N+" numbers. */
export const STATS: {value: number; key: string}[] = [
  {value: 12, key: 'years'},
  {value: 30, key: 'projects'},
  {value: 10, key: 'industries'},
  {value: 20, key: 'clients'},
];

/** Starting prices in EUR (from the previous pricing block), each linked to its service page. */
export const PRICES: {key: string; price: string; slug: string; term?: boolean}[] = [
  {key: 'ai', price: '2,000', slug: 'ai-solutions'},
  {key: 'onec', price: '700', slug: '1c-automation'},
  {key: 'landing', price: '350', slug: 'website-development', term: true},
  {key: 'corporate', price: '800', slug: 'website-development', term: true},
  {key: 'ecommerce', price: '1,500', slug: 'website-development', term: true},
  {key: 'mobile', price: '2,500', slug: 'mobile-development'},
];
