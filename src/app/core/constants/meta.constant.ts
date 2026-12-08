/** Home page meta per language: title ≤ 60 characters, description ≤ 155. */
export interface MetaEntry {
  title: string;
  description: string;
}

export const META_INFO: Record<string, MetaEntry> = {
  ru: {
    title: 'AI-разработка и автоматизация для бизнеса | Solterprise',
    description: 'AI-разработка для учёта, документов, каталога и бэк-офиса компаний. Сначала разбираем процессы, потом автоматизируем. Старт с пилота по фиксированной цене.'
  },
  en: {
    title: 'AI Development for Business Automation | Solterprise',
    description: 'AI development for business: accounting, documents, product catalogs, back office. We map processes first, then automate. Start with a fixed-price pilot.'
  },
  ro: {
    title: 'Dezvoltare AI și automatizare pentru business | Solterprise',
    description: 'Dezvoltare AI pentru contabilitate, documente, cataloage și back-office. Analizăm întâi procesele, apoi automatizăm, pornind de la un pilot la preț fix.'
  }
};
