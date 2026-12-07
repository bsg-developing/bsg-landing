import {afterNextRender, DestroyRef, Directive, effect, inject, input, NgZone, untracked} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {motionAllowed} from '../../../core/utils/motion';

/** Timers of one demo run. A step due while the browser tab is hidden waits for it to come back. */
export class Timeline {
  private timers: number[] = [];

  constructor(private readonly win: Window, private readonly doc: Document) {}

  at(ms: number, fn: () => void): void {
    this.timers.push(this.win.setTimeout(() => (this.doc.hidden ? this.at(600, fn) : fn()), ms));
  }

  clear(): void {
    this.timers.forEach(t => this.win.clearTimeout(t));
    this.timers = [];
  }
}

/**
 * Base of a showcase scenario. Server HTML and the no-motion case show the final state.
 * In the browser, with motion allowed, the scenario plays once each time its tab becomes
 * active (`play`), and returns to the final state when the tab is left (`rest`).
 * Everything runs outside the Angular zone; timers are cleared on destroy.
 */
@Directive()
export abstract class ShowcaseDemo {
  readonly active = input(false);

  protected readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private tl: Timeline | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      this.tl = new Timeline(win, this.document);
      this.zone.runOutsideAngular(() => this.setup(win));
      this.sync(this.active());
    });
    effect(() => {
      const on = this.active();
      untracked(() => this.sync(on));
    });
    destroyRef.onDestroy(() => {
      this.tl?.clear();
      this.teardown();
    });
  }

  /** One-time browser setup (e.g. split text), called before the first play. */
  protected setup(_win: Window): void {}

  protected teardown(): void {}

  /** Arm the start state and schedule the steps on `tl`. */
  protected abstract play(tl: Timeline): void;

  /** Back to the final state (remove the classes that arm the start state). */
  protected abstract rest(): void;

  private sync(on: boolean): void {
    const tl = this.tl;
    if (!tl) return;
    tl.clear();
    this.zone.runOutsideAngular(() => (on ? this.play(tl) : this.rest()));
  }
}
