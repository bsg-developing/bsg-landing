import {afterNextRender, DestroyRef, Directive, inject, NgZone, signal} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {motionAllowed} from '../../../core/utils/motion';

/** Timers of one illustration run. `offset` is added to every step scheduled with `at`. */
export class Timeline {
  offset = 0;
  private timers: number[] = [];

  constructor(private readonly win: Window) {}

  at(ms: number, fn: () => void): void {
    this.timers.push(this.win.setTimeout(fn, ms + this.offset));
  }

  clear(): void {
    this.timers.forEach(t => this.win.clearTimeout(t));
    this.timers = [];
  }
}

/** Visible share of the element that starts the run. */
const START_RATIO = .35;

/** What a looping element listens to. `change` is called whenever one of the flags changes. */
export interface ViewState {
  /** At least START_RATIO of the element is on screen. */
  inView: boolean;
  /** Some part of the element is on screen. */
  onScreen: boolean;
  /** The browser tab is visible. */
  shown: boolean;
  /** A mouse is over the element, or keyboard focus is inside it. */
  held: boolean;
}

/**
 * Watches the visibility of `el` (IntersectionObserver), the browser tab (visibilitychange),
 * a mouse over it (touch and pen are ignored, so a tap does not leave it "hovered") and keyboard
 * focus inside it (`:focus-visible`, so a mouse click on a button does not hold it after the
 * pointer leaves). Browser only, call outside the Angular zone. Returns the cleanup function.
 */
export function watchView(doc: Document, el: Element, change: (s: ViewState) => void): () => void {
  const s: ViewState = {inView: false, onScreen: false, shown: !doc.hidden, held: false};
  let hover = false;
  let focus = false;
  const emit = () => {
    s.held = hover || focus;
    change(s);
  };
  const io = new IntersectionObserver(([en]) => {
    s.onScreen = en.isIntersecting;
    s.inView = en.isIntersecting && en.intersectionRatio >= START_RATIO;
    emit();
  }, {threshold: [0, START_RATIO]});
  const onVisibility = () => {
    s.shown = !doc.hidden;
    emit();
  };
  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    hover = true;
    emit();
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !hover) return;
    hover = false;
    emit();
  };
  const onFocusIn = (e: FocusEvent) => {
    const t = e.target as Element | null;
    const f = !!t?.matches?.(':focus-visible');
    if (f !== focus) {
      focus = f;
      emit();
    }
  };
  const onFocusOut = (e: FocusEvent) => {
    if (focus && !el.contains(e.relatedTarget as Node | null)) {
      focus = false;
      emit();
    }
  };
  const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) =>
    el.addEventListener(type, fn as EventListener);
  const off = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) =>
    el.removeEventListener(type, fn as EventListener);

  io.observe(el);
  doc.addEventListener('visibilitychange', onVisibility);
  on('pointerenter', onEnter);
  on('pointerleave', onLeave);
  on('focusin', onFocusIn);
  on('focusout', onFocusOut);
  return () => {
    io.disconnect();
    doc.removeEventListener('visibilitychange', onVisibility);
    off('pointerenter', onEnter);
    off('pointerleave', onLeave);
    off('focusin', onFocusIn);
    off('focusout', onFocusOut);
  };
}

/** One illustration: how to arm its start state, play the steps and show the final state at once. */
export interface LoopSpec {
  /** Start state ("before"). Called while the content is not visible to the visitor. */
  arm(): void;
  /** Schedules the steps on `tl` and returns when the result has fully appeared (ms). */
  play(tl: Timeline): number;
  /** Final state, as in the server HTML. */
  rest(): void;
}

export interface Loop {
  /** Stops the loop on the result (true) or starts it again (false). */
  setPaused(paused: boolean): void;
  stop(): void;
}

/** How long the result stays on screen before the loop starts again. */
export const HOLD_MS = 3500;
/** Content fade out / in between two runs. */
const OUT_MS = 500;
const IN_MS = 500;
/** After the mouse or focus leaves an illustration that holds its result. */
const RESUME_MS = 1500;

/**
 * Plays an illustration in a loop while it is on screen: start state, steps, the result held for
 * HOLD_MS, then the content fades out (the frame stays), is reset while invisible, fades in and
 * plays again. A mouse over it or keyboard focus inside lets the run reach the result and holds it
 * there until the pointer or focus leaves. Off screen or in a hidden tab nothing runs: the content
 * is reset to the start state at once, and the next visit plays from the beginning. Paused by the
 * visitor, it shows the result until started again.
 * Fading uses `.sc-loop`, `.sc-out` and `.sc-in` on `el` (global styles): every direct child except
 * the header (`.sc-head`) and the caption (`.sc-cap`) fades.
 * Browser only, call outside the Angular zone.
 */
export function loopOnView(win: Window, doc: Document, el: HTMLElement, spec: LoopSpec): Loop {
  const tl = new Timeline(win);
  let phase: 'idle' | 'play' | 'hold' | 'out' = 'idle';
  /** The content shows the start state and nothing has played on it yet. */
  let armed = false;
  let paused = false;
  let view: ViewState = {inView: false, onScreen: false, shown: !doc.hidden, held: false};

  const fades = (out: boolean, inn: boolean) => {
    el.classList.toggle('sc-out', out);
    el.classList.toggle('sc-in', inn);
  };

  /** Steps from the start state; `delay` leaves room for the fade in. */
  const playFrom = (delay: number) => {
    tl.clear();
    armed = false;
    phase = 'play';
    tl.offset = delay;
    const end = spec.play(tl);
    tl.offset = 0;
    if (delay) tl.at(delay, () => fades(false, false));
    tl.at(delay + end, result);
  };

  const result = () => {
    phase = 'hold';
    if (!view.held) tl.at(HOLD_MS, fadeOut);
  };

  const fadeOut = () => {
    tl.clear();
    phase = 'out';
    fades(true, false);
    tl.at(OUT_MS + 50, () => {
      spec.arm();
      fades(false, true);
      playFrom(IN_MS);
    });
  };

  /** Nothing runs; the start state waits for the next visit (unless paused on the result). */
  const halt = () => {
    tl.clear();
    phase = 'idle';
    fades(false, false);
    if (!paused && !armed) {
      spec.arm();
      armed = true;
    }
  };

  const update = (s: ViewState) => {
    const heldChanged = s.held !== view.held;
    view = {...s};
    if (paused) return;
    if (!s.shown || !s.onScreen) {
      if (phase !== 'idle' || !armed) halt();
      return;
    }
    if (phase === 'idle') {
      if (!s.inView) return;
      if (armed) playFrom(0);
      else fadeOut();
      return;
    }
    if (!heldChanged) return;
    if (s.held) {
      if (phase === 'hold') tl.clear();
      else if (phase === 'out') {
        // pointed at while fading: bring the result back
        tl.clear();
        phase = 'hold';
        fades(false, true);
        tl.at(IN_MS, () => fades(false, false));
      }
    } else if (phase === 'hold') {
      tl.clear();
      fades(false, false);
      tl.at(RESUME_MS, fadeOut);
    }
  };

  el.classList.add('sc-loop');
  const unwatch = watchView(doc, el, update);

  return {
    setPaused(p: boolean) {
      if (p === paused) return;
      paused = p;
      tl.clear();
      phase = 'idle';
      fades(false, false);
      if (p) {
        armed = false;
        spec.rest();
      } else {
        update(view);
      }
    },
    stop() {
      tl.clear();
      unwatch();
    },
  };
}

/**
 * Lights the items of a list one after another in a loop (`cls` on one item at a time), `stepMs`
 * per item. Stops and clears the light while the list is off screen, the tab is hidden, or a mouse
 * or keyboard focus is on the list (real hover and focus take over). Browser only, call outside the
 * Angular zone. Returns the cleanup function.
 */
export function cycleOnView(win: Window, doc: Document, list: Element, items: () => Element[], cls: string,
                            stepMs: number, firstMs: number): () => void {
  const tl = new Timeline(win);
  let i = -1;
  let running = false;
  const light = (k: number) => items().forEach((el, j) => el.classList.toggle(cls, j === k));
  const next = () => {
    tl.clear(); // drop the id of the timer that has just fired
    const all = items();
    i = all.length ? (i + 1) % all.length : -1;
    light(i);
    tl.at(stepMs, next);
  };
  const unwatch = watchView(doc, list, s => {
    const run = s.onScreen && s.shown && !s.held;
    if (run === running) return;
    running = run;
    tl.clear();
    if (run) tl.at(firstMs, next);
    else light(-1);
  });
  return () => {
    tl.clear();
    unwatch();
  };
}

/**
 * Base of an illustration next to its offer. Server HTML, the no-JS page and reduced motion show
 * the final state; in the browser the illustration plays in a loop while it is on screen
 * (see `loopOnView`). `paused` and `toggle` drive the pause button (`app-loop-toggle`).
 */
@Directive()
export abstract class PlayOnView {
  protected readonly document = inject(DOCUMENT);
  readonly paused = signal(false);
  private readonly zone = inject(NgZone);
  private loop: Loop | null = null;

  constructor() {
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      this.zone.runOutsideAngular(() => {
        this.setup();
        this.loop = loopOnView(win, this.document, this.frame(), {
          arm: () => this.arm(),
          play: tl => this.play(tl),
          rest: () => this.rest(),
        });
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.loop?.stop();
      this.teardown();
    });
  }

  toggle(): void {
    const p = !this.paused();
    this.paused.set(p);
    this.zone.runOutsideAngular(() => this.loop?.setPaused(p));
  }

  /** The illustration frame: it is watched, and its content fades between runs. */
  protected abstract frame(): HTMLElement;

  /** One-time browser setup (e.g. split text), called before the first run. */
  protected setup(): void {}

  protected teardown(): void {}

  /** Start state: add `.run` and remove the classes the steps set. */
  protected abstract arm(): void;

  /** Schedule the steps on `tl`, return when the result has fully appeared (ms). */
  protected abstract play(tl: Timeline): number;

  /** Final state: remove the classes that arm the start state. */
  protected rest(): void {
    this.frame().classList.remove('run');
  }
}
