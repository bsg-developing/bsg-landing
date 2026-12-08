import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, viewChild} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {finePointer, motionAllowed, onScrollFrame} from '../../../core/utils/motion';
import {plainText, splitInto} from '../../../core/utils/split-text';
import {cycleOnView} from '../demos/play-on-view';
import {DIRECTIONS} from '../home.data';

/**
 * First screen: headline, offer, main call to action and an overview of the directions that links
 * to their sections (the illustrations live there, next to each offer). Server HTML has the headline
 * as plain text; in the browser, when motion is allowed, an aria-hidden word-by-word copy is built
 * next to it and the hero plays in.
 */
@Component({
  selector: 'app-hero',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  readonly lr = inject(LangRouteService);
  readonly directions = DIRECTIONS;
  readonly contactFragment = CONTACT_FRAGMENT;

  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly h1 = viewChild.required<ElementRef<HTMLElement>>('h1');
  private readonly h1src = viewChild.required<ElementRef<HTMLElement>>('h1src');
  private readonly ov = viewChild.required<ElementRef<HTMLElement>>('ov');

  constructor() {
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      this.zone.runOutsideAngular(() => this.animate(win));
    });
  }

  private animate(win: Window): void {
    const hero = this.hero().nativeElement;
    const h1 = this.h1().nativeElement;
    const src = this.h1src().nativeElement;
    const fx = this.document.createElement('span');
    fx.className = 'h1-fx';
    fx.setAttribute('aria-hidden', 'true');

    const build = () => {
      splitInto(src, fx, 'words');
      h1.setAttribute('aria-label', plainText(src));
      if (!fx.isConnected) h1.appendChild(fx);
      h1.classList.add('is-split');
      this.setLines(fx);
    };

    hero.classList.add('hero-seq');
    build();

    // The headline text is owned by Angular and changes with the language: rebuild the copy.
    const mo = new MutationObserver(build);
    mo.observe(src, {subtree: true, childList: true, characterData: true});

    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      this.setLines(fx);
      win.requestAnimationFrame(() => win.requestAnimationFrame(() => hero.classList.add('is-in')));
    };
    this.document.fonts?.ready.then(go);
    const fallback = win.setTimeout(go, 700);

    // Horizon drifts with the scroll on desktop.
    const fine = finePointer(win);
    const stop = onScrollFrame(win, () => {
      const y = win.scrollY || 0;
      if (fine && win.innerWidth >= 900 && y < 1600) hero.style.setProperty('--py', (y * .12).toFixed(1) + 'px');
    });

    // The overview of the directions lights its rows in turn, like a hover, while nobody points at it.
    const ov = this.ov().nativeElement;
    const stopCycle = cycleOnView(win, this.document, ov, () => Array.from(ov.querySelectorAll('a')), 'is-hl', 2500, 2600);

    this.destroyRef.onDestroy(() => {
      mo.disconnect();
      stop();
      stopCycle();
      win.clearTimeout(fallback);
    });
  }

  /** Words on the same line rise together: store the line index on each word. */
  private setLines(fx: HTMLElement): void {
    const tops: number[] = [];
    fx.querySelectorAll<HTMLElement>('.w').forEach(w => {
      const t = Math.round(w.offsetTop / 6);
      let i = tops.indexOf(t);
      if (i < 0) {
        tops.push(t);
        i = tops.length - 1;
      }
      (w.firstElementChild as HTMLElement | null)?.style.setProperty('--l', String(i));
    });
  }
}
