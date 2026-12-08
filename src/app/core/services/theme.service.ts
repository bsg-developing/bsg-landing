import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {inject, Injectable, PLATFORM_ID} from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const THEME_COLOR: Record<Theme, string> = {dark: '#09090B', light: '#F5F4F0'};

/**
 * Theme switching. The initial theme is applied by the inline script in index.html
 * before first paint; this service only toggles it in the browser. Templates never
 * depend on the current theme (icons are switched by CSS), so SSR and client markup match.
 */
@Injectable({providedIn: 'root'})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private initialized = false;
  private themingTimer: ReturnType<typeof setTimeout> | undefined;

  /** Call once in the browser (e.g. from afterNextRender). */
  init(): void {
    if (!this.isBrowser || this.initialized) return;
    this.initialized = true;
    this.apply(this.current(), false);

    const mq = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: light)');
    mq?.addEventListener?.('change', () => {
      if (!this.stored()) this.apply(mq.matches ? 'light' : 'dark', true);
    });
  }

  toggle(): void {
    if (!this.isBrowser) return;
    const next: Theme = this.current() === 'dark' ? 'light' : 'dark';
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked: the choice lives until reload */
    }
    this.apply(next, true);
  }

  current(): Theme {
    const attr = this.document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    const light = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: light)').matches;
    return light ? 'light' : 'dark';
  }

  private stored(): Theme | null {
    try {
      const v = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }

  private apply(theme: Theme, smooth: boolean): void {
    const root = this.document.documentElement;
    const reduce = this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (smooth && !reduce) {
      root.classList.add('theming');
      clearTimeout(this.themingTimer);
      this.themingTimer = setTimeout(() => root.classList.remove('theming'), 520);
    }
    root.setAttribute('data-theme', theme);
    this.document.querySelectorAll('meta[name="theme-color"]')
      .forEach(m => m.setAttribute('content', THEME_COLOR[theme]));
  }
}
