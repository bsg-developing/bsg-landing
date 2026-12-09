import {inject, Injectable } from '@angular/core';
import {ActivatedRoute, ActivatedRouteSnapshot, NavigationEnd, Router} from '@angular/router';
import {TranslocoService} from '@jsverse/transloco';
import {Meta, Title} from '@angular/platform-browser';
import {filter, take} from 'rxjs';
import {DOCUMENT} from '@angular/common';
import {META_INFO} from '../constants/meta.constant';

const SUPPORTED_LANGS = ['en', 'ru', 'ro'];

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private translateService = inject(TranslocoService);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private document = inject(DOCUMENT);

  public initializeMetaTags() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
      )
      .subscribe((event: NavigationEnd) => {
        const lang = this.route.firstChild?.snapshot.paramMap.get('lang');
        const isSupportedLang = !!lang && SUPPORTED_LANGS.includes(lang);

        // 404 (NotfoundComponent sets noindex + status): no canonical/hreflang, no home meta.
        // Unknown language never matches `:lang` (canMatch guard), so the top-level 404 is shown in English.
        if (this.isNotFound()) {
          const notFoundLang = isSupportedLang ? lang! : 'en';
          this.translateService.setActiveLang(notFoundLang);
          this.removeIndexingLinks();
          if (this.document?.documentElement) {
            this.document.documentElement.lang = notFoundLang;
          }
          this.setNotFoundMeta(notFoundLang);
          return;
        }

        if (!isSupportedLang) return;
        this.translateService.setActiveLang(lang!);

        // Service pages set their own meta via ServiceDetailComponent
        if (event.urlAfterRedirects.includes('/services/')) return;

        const meta = META_INFO[lang!];
        if (meta) {
          this.updateMetaTags(lang!, meta.title, meta.description);
        }
      });
  }

  private isNotFound(): boolean {
    let snapshot: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (snapshot?.firstChild) {
      snapshot = snapshot.firstChild;
    }
    return !!snapshot?.data?.['notFound'];
  }

  /** Title and description of the 404 page in its language (robots is set by NotfoundComponent). */
  private setNotFoundMeta(lang: string): void {
    this.translateService.selectTranslateObject('notFound', {}, lang).pipe(take(1)).subscribe(t => {
      if (!t?.metaTitle) return;
      this.titleService.setTitle(t.metaTitle);
      this.metaService.updateTag({ name: 'description', content: t.metaDescription });
      this.metaService.updateTag({ property: 'og:title', content: t.metaTitle });
      this.metaService.updateTag({ property: 'og:description', content: t.metaDescription });
      this.metaService.updateTag({ name: 'twitter:title', content: t.metaTitle });
      this.metaService.updateTag({ name: 'twitter:description', content: t.metaDescription });
    });
  }

  private removeIndexingLinks(): void {
    if (!this.document) return;
    this.document.querySelectorAll('link[rel="canonical"], link[hreflang]').forEach((el: Element) => el.remove());
  }

  private updateMetaTags(lang: string, title: string, description: string) {
    this.titleService.setTitle(title);

    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ name: 'robots', content: 'index, follow' });

    const canonicalUrl = `https://solterprise.com/${lang}`;

    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });
    this.updateOgLocale(lang);

    this.metaService.updateTag({ name: 'twitter:title', content: title });
    this.metaService.updateTag({ name: 'twitter:description', content: description });

    this.updateCanonicalUrl(canonicalUrl);
    this.updateHreflangLinks();

    if (this.document?.documentElement) {
      this.document.documentElement.lang = lang;
    }
  }

  private updateHreflangLinks(): void {
    if (!this.document) return;
    const languages = ['en', 'ru', 'ro'];
    this.document.querySelectorAll('link[hreflang]').forEach((el: Element) => el.remove());
    for (const l of languages) {
      const link = this.document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = l;
      link.href = `https://solterprise.com/${l}`;
      this.document.head.appendChild(link);
    }
    // x-default points to the English version
    const xDefault = this.document.createElement('link');
    xDefault.rel = 'alternate';
    xDefault.hreflang = 'x-default';
    xDefault.href = 'https://solterprise.com/en';
    this.document.head.appendChild(xDefault);
  }

  private updateCanonicalUrl(url: string): void {
    if (!this.document) return;
    let link = this.document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  public setServiceMeta(lang: string, service: any): void {
    const currentLang = (['ru', 'en', 'ro'].includes(lang)) ? lang : 'en';
    const customMeta = service.meta?.[currentLang];

    let pageTitle: string;
    let description: string;

    if (customMeta) {
      pageTitle = customMeta.title;
      description = customMeta.description;
    } else {
      const title = currentLang === 'ro'
        ? (service.titleRo ?? service.title)
        : currentLang === 'ru'
          ? service.title
          : (service.titleEng ?? service.title);

      const desc = currentLang === 'ro'
        ? (service.descriptionRo ?? service.description)
        : currentLang === 'ru'
          ? service.description
          : (service.descriptionEng ?? service.description);

      // EN titles go without geo; RU/RO keep it
      const locationSuffix: Record<string, string> = {
        ru: ' в Молдове', en: '', ro: ' în Moldova'
      };
      pageTitle = `${title}${locationSuffix[currentLang]} | Solterprise`;
      description = desc;
    }

    const canonicalUrl = `https://solterprise.com/${currentLang}/services/${service.slug}`;

    this.titleService.setTitle(pageTitle);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ name: 'robots', content: 'index, follow' });

    this.metaService.updateTag({ property: 'og:title', content: pageTitle });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });
    this.updateOgLocale(currentLang);

    this.metaService.updateTag({ name: 'twitter:title', content: pageTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: description });

    this.updateCanonicalUrl(canonicalUrl);
    this.updateServiceHreflangLinks(service.slug);

    if (this.document?.documentElement) {
      this.document.documentElement.lang = currentLang;
    }
  }

  private updateServiceHreflangLinks(slug: string): void {
    if (!this.document) return;
    const languages = ['en', 'ru', 'ro'];
    this.document.querySelectorAll('link[hreflang]').forEach((el: Element) => el.remove());
    for (const l of languages) {
      const link = this.document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = l;
      link.href = `https://solterprise.com/${l}/services/${slug}`;
      this.document.head.appendChild(link);
    }
    // x-default points to the English version
    const xDefault = this.document.createElement('link');
    xDefault.rel = 'alternate';
    xDefault.hreflang = 'x-default';
    xDefault.href = `https://solterprise.com/en/services/${slug}`;
    this.document.head.appendChild(xDefault);
  }

  private updateOgLocale(lang: string): void {
    const localeMap: Record<string, string> = { en: 'en_US', ru: 'ru_RU', ro: 'ro_MD' };
    const alternates: Record<string, string[]> = {
      en: ['ru_RU', 'ro_MD'],
      ru: ['en_US', 'ro_MD'],
      ro: ['en_US', 'ru_RU']
    };
    this.metaService.updateTag({ property: 'og:locale', content: localeMap[lang] || 'en_US' });
    // Remove old alternate tags and re-add
    this.metaService.removeTag("property='og:locale:alternate'");
    for (const alt of alternates[lang] || []) {
      this.metaService.addTag({ property: 'og:locale:alternate', content: alt });
    }
  }

  public setNoIndexNoFollow(): void {
    this.metaService.removeTag("name='robots'");

    this.metaService.addTag({ name: 'robots', content: 'noindex, nofollow' });
  }
}
