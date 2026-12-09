import {computed, inject, Injectable, signal} from '@angular/core';
import {ActivatedRouteSnapshot, NavigationEnd, Router} from '@angular/router';
import {filter} from 'rxjs';
import {LANGUAGES} from '../configs/languages.config';

const CODES = LANGUAGES.map(l => l.code);
const DEFAULT_LANG = 'en';

/**
 * Current language and path taken from the URL (/{lang}/rest), as signals.
 * Works the same on the server and in the browser, so links built from it
 * are identical in prerendered HTML and after hydration.
 */
@Injectable({providedIn: 'root'})
export class LangRouteService {
  private readonly router = inject(Router);
  private readonly path = signal(this.clean(this.router.url));

  /** true while the active route is the 404 page (route data `notFound`), same on server and client */
  readonly notFound = signal(false);

  /** current language code, falls back to 'en' */
  readonly lang = computed(() => {
    const first = this.path().split('/')[1];
    return CODES.includes(first) ? first : DEFAULT_LANG;
  });

  /** path after the language segment, '' for the home page, e.g. '/services/ai-solutions' */
  readonly rest = computed(() => {
    const segments = this.path().split('/');
    return CODES.includes(segments[1]) ? segments.slice(2).filter(Boolean).map(s => '/' + s).join('') : '';
  });

  readonly home = computed(() => '/' + this.lang());
  readonly isServicePage = computed(() => !this.notFound() && this.rest().startsWith('/services/'));

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => {
        this.path.set(this.clean(e.urlAfterRedirects));
        this.notFound.set(this.isNotFoundRoute());
      });
  }

  /** the same page in another language; from the 404 page, the home page of that language */
  pathFor(lang: string): string {
    return '/' + lang + (this.notFound() ? '' : this.rest());
  }

  private isNotFoundRoute(): boolean {
    let snapshot: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (snapshot?.firstChild) snapshot = snapshot.firstChild;
    return !!snapshot?.data?.['notFound'];
  }

  private clean(url: string): string {
    return (url || '/').split(/[?#]/)[0];
  }
}
