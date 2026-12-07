import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, viewChild} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {clamp01, motionAllowed, onScrollFrame} from '../../../core/utils/motion';
import {BUILD_GATES, PROCESS_STEPS} from '../home.data';

/** Four steps on a timeline whose line fills as you scroll, "How we build" and the next step. */
@Component({
  selector: 'app-home-process',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
  templateUrl: './process.component.html',
  styleUrl: './process.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProcessComponent {
  readonly lr = inject(LangRouteService);
  readonly contactFragment = CONTACT_FRAGMENT;
  readonly steps = PROCESS_STEPS;
  readonly gates = BUILD_GATES;

  private readonly document = inject(DOCUMENT);
  private readonly stepsEl = viewChild.required<ElementRef<HTMLElement>>('stepList');

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      const el = this.stepsEl().nativeElement;
      el.classList.add('is-drawn');
      const stop = zone.runOutsideAngular(() => onScrollFrame(win, () => {
        const r = el.getBoundingClientRect();
        const p = clamp01((win.innerHeight * .72 - r.top) / Math.max(r.height, 1));
        el.style.setProperty('--p', p.toFixed(3));
      }));
      destroyRef.onDestroy(stop);
    });
  }
}
