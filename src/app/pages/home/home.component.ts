import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {ContactFormComponent} from '../../layouts/contact-form/contact-form.component';
import {finePointer, motionAllowed} from '../../core/utils/motion';
import {HeroComponent} from './hero/hero.component';
import {ServicesComponent} from './services/services.component';
import {ProcessComponent} from './process/process.component';
import {StackComponent} from './stack/stack.component';
import {ClientLogosComponent} from './client-logos/client-logos.component';
import {AnalysisComponent} from './analysis/analysis.component';
import {PricingComponent} from './pricing/pricing.component';

/** Blocks that appear on scroll; siblings get a growing delay. */
const REVEAL_GROUPS = [
  'app-client-logos li', '.vb-sec__head', '.b-dir', '.b-also', '.b-an > *', '.b-steps li', '.b-build',
  '.b-price', '.b-group', '.b-contact > *',
];

/**
 * Home page: a stack of independent section components. Page-level motion lives here:
 * scroll reveal and desktop pointer effects. Both run only in the browser, outside the
 * Angular zone, and only when motion is allowed.
 */
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent, ClientLogosComponent, ServicesComponent, AnalysisComponent, ProcessComponent,
    PricingComponent, StackComponent, ContactFormComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const zone = inject(NgZone);
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      zone.runOutsideAngular(() => {
        this.armReveal(win);
        if (finePointer(win)) this.bindPointer();
      });
    });
  }

  /**
   * Armed by the first real scroll, so a page that is never scrolled is always complete.
   * Only blocks below the fold are hidden, then revealed once as they come into view.
   */
  private armReveal(win: Window): void {
    const root = this.host.nativeElement;
    const targets: HTMLElement[] = [];
    REVEAL_GROUPS.forEach(sel => {
      root.querySelectorAll<HTMLElement>(sel).forEach(el => {
        const sibs = Array.from(el.parentElement?.children ?? []).filter(x => x.matches(sel));
        el.style.setProperty('--i', String(Math.min(sibs.indexOf(el), 8)));
        targets.push(el);
      });
    });

    const timers: number[] = [];
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target as HTMLElement;
        io.unobserve(el);
        el.classList.add('in');
        timers.push(win.setTimeout(() => el.classList.remove('rv', 'in'), 1500));
      });
    }, {threshold: .08, rootMargin: '0px 0px -6% 0px'});

    const events = ['scroll', 'wheel', 'touchmove', 'keydown'];
    const firstScroll = () => {
      events.forEach(t => win.removeEventListener(t, firstScroll));
      const vh = win.innerHeight;
      targets.forEach(el => {
        if (el.getBoundingClientRect().top > vh * .96) {
          el.classList.add('rv');
          io.observe(el);
        }
      });
    };
    events.forEach(t => win.addEventListener(t, firstScroll, {passive: true}));

    this.destroyRef.onDestroy(() => {
      events.forEach(t => win.removeEventListener(t, firstScroll));
      io.disconnect();
      timers.forEach(t => win.clearTimeout(t));
      targets.forEach(el => el.classList.remove('rv', 'in'));
    });
  }

  /** Buttons lean towards the cursor; direction cards get a spotlight under it. */
  private bindPointer(): void {
    let lastBtn: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      const btn = t?.closest<HTMLElement>('.btn') ?? null;
      if (lastBtn && lastBtn !== btn) {
        lastBtn.style.removeProperty('--bx');
        lastBtn.style.removeProperty('--by');
        lastBtn = null;
      }
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--bx', (((e.clientX - r.left) / r.width - .5) * 6).toFixed(1) + 'px');
        btn.style.setProperty('--by', (((e.clientY - r.top) / r.height - .5) * 4).toFixed(1) + 'px');
        lastBtn = btn;
      }
      const card = t?.closest<HTMLElement>('.b-dir');
      if (card) {
        const c = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - c.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (e.clientY - c.top).toFixed(0) + 'px');
      }
    };
    this.document.addEventListener('pointermove', onMove, {passive: true});
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('pointermove', onMove);
      lastBtn?.style.removeProperty('--bx');
      lastBtn?.style.removeProperty('--by');
    });
  }
}
