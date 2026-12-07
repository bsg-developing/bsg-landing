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
    title: 'Solterprise | AI-разработка и автоматизация для бизнеса',
    description: 'Анализ процессов, AI в ERP, 1С и учёте, AI-агенты для бэк-офиса, контент для каталогов и MVP. Начинаем с рутины, которая мешает вашей команде.',
    keywords: ''
  },
  en: {
    title: 'Solterprise | AI engineering for business automation',
    description: 'Process analysis, AI inside ERP, 1C and accounting, back-office AI agents, store catalog content and MVPs. We start from the routine your team wants gone.',
    keywords: ''
  },
  ro: {
    title: 'Solterprise | Dezvoltare AI și automatizare pentru business',
    description: 'Analiza proceselor, AI în ERP, 1C și contabilitate, agenți AI pentru back-office, conținut de catalog și MVP. Pornim de la rutina echipei voastre.',
    keywords: ''
  }
};
