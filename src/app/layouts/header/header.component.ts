import {afterNextRender, Component, DestroyRef, ElementRef, inject, NgZone, viewChild} from '@angular/core';
import {DOCUMENT, NgTemplateOutlet, UpperCasePipe} from '@angular/common';
import {NavigationEnd, Router, RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {filter} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {LANGUAGES} from '../../core/configs/languages.config';
import {CONTACT_FRAGMENT, MENU_ITEMS} from '../../core/constants/menu-items';
import {LangRouteService} from '../../core/services/lang-route.service';
import {ThemeService} from '../../core/services/theme.service';
import {motionAllowed} from '../../core/utils/motion';

@Component({
  selector: 'app-header',
  imports: [RouterLink, TranslocoPipe, UpperCasePipe, NgTemplateOutlet],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  readonly lr = inject(LangRouteService);
  readonly menuItems = MENU_ITEMS;
  readonly languages = LANGUAGES;
  readonly contactFragment = CONTACT_FRAGMENT;

  private readonly theme = inject(ThemeService);
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly hdr = viewChild.required<ElementRef<HTMLElement>>('hdr');
  private readonly prog = viewChild.required<ElementRef<HTMLElement>>('prog');

  constructor() {
    inject(Router).events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.closeAll());

    afterNextRender(() => {
      this.theme.init();
      this.zone.runOutsideAngular(() => {
        this.bindDismiss();
        if (motionAllowed(this.document.defaultView)) this.bindScroll();
      });
    });
  }

  /** The contact form is on the home page and on service pages; elsewhere (404 too) go home. */
  ctaPath(): string {
    return this.lr.isServicePage() ? this.lr.home() + this.lr.rest() : this.lr.home();
  }

  toggleTheme(): void {
    this.theme.toggle();
  }

  close(details: HTMLDetailsElement): void {
    details.open = false;
  }

  private closeAll(): void {
    this.host.nativeElement.querySelectorAll?.('details[open]')
      .forEach(d => (d as HTMLDetailsElement).open = false);
  }

  /** Click outside an open menu or Escape closes it. */
  private bindDismiss(): void {
    const onClick = (e: Event) => {
      this.host.nativeElement.querySelectorAll('details[open]').forEach(d => {
        if (!d.contains(e.target as Node)) (d as HTMLDetailsElement).open = false;
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const open = this.host.nativeElement.querySelector<HTMLDetailsElement>('details[open]');
      if (open) {
        open.open = false;
        open.querySelector('summary')?.focus();
      }
    };
    this.document.addEventListener('click', onClick);
    this.document.addEventListener('keydown', onKey);
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('click', onClick);
      this.document.removeEventListener('keydown', onKey);
    });
  }

  /** Header state on scroll and the reading progress line (browser only, motion allowed). */
  private bindScroll(): void {
    const win = this.document.defaultView!;
    const root = this.document.documentElement;
    const hdr = this.hdr().nativeElement;
    const prog = this.prog().nativeElement;
    let ticking = false;

    const frame = () => {
      ticking = false;
      const y = win.scrollY || 0;
      hdr.classList.toggle('is-scrolled', y > 40);
      const max = root.scrollHeight - win.innerHeight;
      const p = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      prog.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        win.requestAnimationFrame(frame);
      }
    };

    win.addEventListener('scroll', onScroll, {passive: true});
    win.addEventListener('resize', onScroll, {passive: true});
    this.destroyRef.onDestroy(() => {
      win.removeEventListener('scroll', onScroll);
      win.removeEventListener('resize', onScroll);
    });
    frame();
  }
}
