/** Home page meta per language: title ≤ 60 characters, description ≤ 155. */
export interface MetaEntry {
  title: string;
  description: string;
  /**
   * @deprecated Not used for SEO any more; kept empty only because SeoService still passes it
   * to a string parameter. Delete once SeoService stops reading it.
   */
  keywords: string;
}

export const META_INFO: Record<string, MetaEntry> = {
  ru: {
    title: 'Solterprise | AI-разработка для бизнеса: запуск за недели',
    description: 'AI в ERP, 1С и учёте, AI-агенты для бэк-офиса, AI-контент для каталогов интернет-магазинов и быстрый MVP. Пилот по фиксированной цене за 2–4 недели.',
    keywords: ''
  },
  en: {
    title: 'Solterprise | AI engineering for business, shipped in weeks',
    description: 'AI inside ERP, 1C and accounting, AI agents for back-office automation, AI content for store catalogs and fast MVPs. Fixed-price pilot in 2–4 weeks.',
    keywords: ''
  },
  ro: {
    title: 'Solterprise | Dezvoltare AI pentru business, în săptămâni',
    description: 'AI în ERP, 1C și contabilitate, agenți AI pentru back-office, conținut AI pentru magazine online și MVP rapid. Pilot la preț fix în 2–4 săptămâni.',
    keywords: ''
  }
};
