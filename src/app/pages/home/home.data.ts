/** Static data of the home page blocks. Texts live in i18n under `home.*`. */

export interface Direction {
  /** i18n key under home.services and suffix of the card id (`dir-<key>`) */
  key: 'erp' | 'agents' | 'catalog' | 'mvp';
  /** slug of the service page behind "Learn more" */
  slug: string;
}

export const DIRECTIONS: Direction[] = [
  {key: 'erp', slug: '1c-automation'},
  {key: 'agents', slug: 'ai-solutions'},
  {key: 'catalog', slug: 'ai-solutions'},
  {key: 'mvp', slug: 'website-development'},
];

/** "Also:" line under the directions */
export const ALSO_LINKS: {key: string; slug: string}[] = [
  {key: 'oneC', slug: '1c-automation'},
  {key: 'integrations', slug: 'integrations-and-automation'},
  {key: 'devops', slug: 'devops-and-infrastructure'},
];

export const DIRECTION_POINTS = ['p1', 'p2', 'p3'];

export const PROCESS_STEPS = ['s1', 's2', 's3', 's4'];
export const BUILD_GATES = ['r1', 'r2', 'r3', 'r4', 'r5'];

export const STACK = [
  'Java', 'Spring', 'Angular', 'Flutter', '.NET', '1C',
  'Docker', 'Kubernetes', 'Redis', 'RabbitMQ', 'OpenAI', 'Gemini',
];

/** Sample data of the illustrative "Ask your data" screen: gross margin by month, % */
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
