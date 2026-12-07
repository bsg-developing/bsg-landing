import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, viewChild} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {TranslocoPipe} from '@jsverse/transloco';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {motionAllowed} from '../../../core/utils/motion';
import {plainText, splitInto} from '../../../core/utils/split-text';
import {DEMO_CHART} from '../home.data';

const START_MS = 1100;
const CHAR_MS = 42;
const LOOP_MS = 7200;

/**
 * Illustrative "Ask your data" screen with sample numbers. In the browser, with motion allowed,
 * the question types itself, then the answer appears and the chart draws; the loop repeats calmly.
 */
@Component({
  selector: 'app-ask-demo',
  imports: [TranslocoPipe],
  templateUrl: './ask-demo.component.html',
  styleUrl: './ask-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AskDemoComponent {
  readonly chart = DEMO_CHART;
  private readonly lr = inject(LangRouteService);
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');
  private readonly q = viewChild.required<ElementRef<HTMLElement>>('q');
  private readonly qsrc = viewChild.required<ElementRef<HTMLElement>>('qsrc');
  private readonly answer = viewChild.required<ElementRef<HTMLElement>>('answer');

  constructor() {
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      this.zone.runOutsideAngular(() => this.run(win));
    });
  }

  /** Sample values use the decimal separator of the page language. */
  num(v: number): string {
    const s = v.toFixed(1);
    return this.lr.lang() === 'en' ? s : s.replace('.', ',');
  }

  private run(win: Window): void {
    const fig = this.demo().nativeElement;
    const q = this.q().nativeElement;
    const src = this.qsrc().nativeElement;
    const ans = this.answer().nativeElement;
    const fx = this.document.createElement('span');
    fx.className = 'q-fx';
    fx.setAttribute('aria-hidden', 'true');

    let timers: number[] = [];
    const clear = () => {
      timers.forEach(t => win.clearTimeout(t));
      timers = [];
    };
    // Waits while the tab is hidden, so the loop does not pile up in background tabs.
    const later = (ms: number, fn: () => void) => {
      timers.push(win.setTimeout(() => (this.document.hidden ? later(600, fn) : fn()), ms));
    };

    const cycle = () => {
      const chars = Array.from(fx.querySelectorAll('.ch'));
      fig.classList.add('run');
      ans.classList.remove('on');
      chars.forEach(c => c.classList.remove('on'));
      chars.forEach((c, i) => later(START_MS + i * CHAR_MS, () => c.classList.add('on')));
      const end = START_MS + chars.length * CHAR_MS;
      later(end + 500, () => ans.classList.add('on'));
      later(end + LOOP_MS, cycle);
    };

    const build = () => {
      clear();
      splitInto(src, fx, 'chars');
      q.setAttribute('aria-label', plainText(src));
      if (!fx.isConnected) q.appendChild(fx);
      q.classList.add('is-split');
      cycle();
    };

    // The question text is owned by Angular and changes with the language: rebuild and restart.
    const mo = new MutationObserver(build);
    mo.observe(src, {subtree: true, childList: true, characterData: true});

    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      build();
    };
    this.document.fonts?.ready.then(go);
    timers.push(win.setTimeout(go, 700));

    this.destroyRef.onDestroy(() => {
      mo.disconnect();
      clear();
    });
  }
}
