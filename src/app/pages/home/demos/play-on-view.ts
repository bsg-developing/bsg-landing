import {afterNextRender, DestroyRef, Directive, ElementRef, inject, NgZone} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {motionAllowed} from '../../../core/utils/motion';

/** Timers of one illustration run. */
export class Timeline {
  private timers: number[] = [];

  constructor(private readonly win: Window) {}

  at(ms: number, fn: () => void): void {
    this.timers.push(this.win.setTimeout(fn, ms));
  }

  clear(): void {
    this.timers.forEach(t => this.win.clearTimeout(t));
    this.timers = [];
  }
}

/** Visible share of the element that starts the run. */
const START_RATIO = .35;
/** Time after the last step for its transition to finish before the final state is fixed. */
const SETTLE_MS = 1600;

/**
 * Plays an illustration once, when `el` comes into view. Browser only, call outside the Angular zone.
 * `play` arms the start state, schedules the steps on the timeline and returns when the last step is due.
 * Nothing runs while the element is off screen or the browser tab is hidden: if either happens during
 * the run, the timers are dropped and `rest` shows the final state at once. `rest` also ends a normal run.
 * Returns the cleanup function.
 */
export function playOnView(win: Window, doc: Document, el: Element, play: (tl: Timeline) => number, rest: () => void): () => void {
  const tl = new Timeline(win);
  let state: 'wait' | 'play' | 'done' = 'wait';
  let inView = false;

  const start = () => {
    state = 'play';
    tl.at(play(tl) + SETTLE_MS, finish);
  };
  const finish = () => {
    tl.clear();
    state = 'done';
    rest();
    detach();
  };
  const io = new IntersectionObserver(([en]) => {
    inView = en.intersectionRatio >= START_RATIO;
    if (state === 'wait' && inView && !doc.hidden) start();
    else if (state === 'play' && !en.isIntersecting) finish();
  }, {threshold: [0, START_RATIO]});
  const onVisibility = () => {
    if (state === 'play' && doc.hidden) finish();
    else if (state === 'wait' && inView && !doc.hidden) start();
  };
  const detach = () => {
    io.disconnect();
    doc.removeEventListener('visibilitychange', onVisibility);
  };

  io.observe(el);
  doc.addEventListener('visibilitychange', onVisibility);
  return () => {
    tl.clear();
    detach();
  };
}

/**
 * Base of an illustration next to its offer. Server HTML, the no-JS page and reduced motion show
 * the final state; in the browser the illustration plays once when it comes into view.
 */
@Directive()
export abstract class PlayOnView {
  protected readonly document = inject(DOCUMENT);

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      zone.runOutsideAngular(() => {
        this.setup();
        const stop = playOnView(win, this.document, host.nativeElement, tl => this.play(tl), () => this.rest());
        destroyRef.onDestroy(() => {
          stop();
          this.teardown();
        });
      });
    });
  }

  /** One-time browser setup (e.g. split text), called before the run. */
  protected setup(): void {}

  protected teardown(): void {}

  /** Arm the start state, schedule the steps on `tl`, return when the last one is due (ms). */
  protected abstract play(tl: Timeline): number;

  /** Final state: remove the classes that arm the start state. */
  protected abstract rest(): void;
}
