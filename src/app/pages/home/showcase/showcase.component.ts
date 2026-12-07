import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, signal, viewChild} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {motionAllowed} from '../../../core/utils/motion';
import {SCENARIOS} from '../home.data';
import {AskDemoComponent} from './ask-demo/ask-demo.component';
import {DocDemoComponent} from './doc-demo/doc-demo.component';
import {CatalogDemoComponent} from './catalog-demo/catalog-demo.component';
import {AgentDemoComponent} from './agent-demo/agent-demo.component';

type PauseReason = 'hover' | 'focus' | 'hidden' | 'offscreen';

/**
 * First-screen showcase: four AI scenarios behind WAI-ARIA tabs.
 *
 * - Server HTML (and the page before hydration) has every scenario's text; the first tab is active.
 *   Without JS (no `html.js`) the tab strip is hidden and all scenarios are shown one under another.
 * - With JS, the panels share one grid cell, so the box is as tall as the tallest scenario and
 *   switching never moves the page. Inactive panels are `visibility: hidden` (out of the a11y tree).
 * - Autoplay (browser, motion allowed) moves to the next tab after the scenario's dwell time.
 *   It pauses on hover, on focus inside, while the browser tab is hidden or the showcase is off
 *   screen, never moves focus, and stops for good once the visitor picks a tab.
 */
@Component({
  selector: 'app-showcase',
  imports: [RouterLink, TranslocoPipe, AskDemoComponent, DocDemoComponent, CatalogDemoComponent, AgentDemoComponent],
  templateUrl: './showcase.component.html',
  styleUrl: './showcase.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcaseComponent {
  readonly lr = inject(LangRouteService);
  readonly scenarios = SCENARIOS;
  readonly active = signal(0);

  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private stopAuto: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      this.zone.runOutsideAngular(() => this.startAuto(win));
    });
  }

  /** A tab chosen by the visitor: show it and end autoplay. */
  select(i: number): void {
    this.stopAuto?.();
    this.active.set(i);
  }

  /** Arrow keys move between tabs (with wrap), Home/End jump to the ends; the tab gets focus. */
  onKey(e: KeyboardEvent): void {
    const n = this.scenarios.length;
    const tabs = Array.from(this.root().nativeElement.querySelectorAll<HTMLElement>('[role="tab"]'));
    const focused = tabs.indexOf(e.target as HTMLElement);
    const cur = focused >= 0 ? focused : this.active();
    const next = e.key === 'ArrowRight' ? (cur + 1) % n
      : e.key === 'ArrowLeft' ? (cur - 1 + n) % n
        : e.key === 'Home' ? 0
          : e.key === 'End' ? n - 1
            : -1;
    if (next < 0) return;
    e.preventDefault();
    this.select(next);
    tabs[next]?.focus();
  }

  private startAuto(win: Window): void {
    const root = this.root().nativeElement;
    const reasons = new Set<PauseReason>();
    let timer = 0;
    let startedAt = 0;
    let remaining = 0;
    let stopped = false;

    const run = () => {
      if (stopped || timer || reasons.size) return;
      startedAt = win.performance.now();
      timer = win.setTimeout(advance, remaining);
      root.classList.remove('is-paused');
    };
    const hold = () => {
      if (timer) {
        win.clearTimeout(timer);
        timer = 0;
        remaining = Math.max(0, remaining - (win.performance.now() - startedAt));
      }
      root.classList.add('is-paused');
    };
    const arm = () => {
      remaining = this.scenarios[this.active()].dwell;
      run();
    };
    const advance = () => {
      timer = 0;
      this.zone.run(() => this.active.set((this.active() + 1) % this.scenarios.length));
      arm();
    };
    const toggle = (reason: PauseReason, on: boolean) => {
      if (on) reasons.add(reason); else reasons.delete(reason);
      if (reasons.size) hold(); else run();
    };

    const onEnter = (e: PointerEvent) => e.pointerType === 'mouse' && toggle('hover', true);
    const onLeave = (e: PointerEvent) => e.pointerType === 'mouse' && toggle('hover', false);
    const onFocusIn = () => toggle('focus', true);
    const onFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) toggle('focus', false);
    };
    const onVisibility = () => toggle('hidden', this.document.hidden);
    const io = new IntersectionObserver(([en]) => toggle('offscreen', !en.isIntersecting), {threshold: .25});

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    this.document.addEventListener('visibilitychange', onVisibility);
    io.observe(root);

    const stop = () => {
      if (stopped) return;
      stopped = true;
      if (timer) win.clearTimeout(timer);
      timer = 0;
      root.classList.remove('is-auto', 'is-paused');
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      this.document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
    };
    this.stopAuto = stop;
    this.destroyRef.onDestroy(stop);

    root.classList.add('is-auto');
    if (root.contains(this.document.activeElement)) reasons.add('focus');
    if (this.document.hidden) reasons.add('hidden');
    arm();
    if (reasons.size) hold();
  }
}
