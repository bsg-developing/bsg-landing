import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, viewChild} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {motionAllowed} from '../../../core/utils/motion';
import {Timeline} from '../showcase/showcase-demo';
import {ANALYSIS_DO, ANALYSIS_GET, ANALYSIS_MAP} from '../home.data';

/**
 * Business analysis of processes: what we do before writing code and what the client gets.
 * The sample process map plays once when it comes into view: steps appear one by one, manual
 * bottlenecks light up and the fix appears next to each. Server HTML shows the final state.
 */
@Component({
  selector: 'app-home-analysis',
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './analysis.component.html',
  styleUrl: './analysis.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalysisComponent {
  readonly lr = inject(LangRouteService);
  readonly contactFragment = CONTACT_FRAGMENT;
  readonly doItems = ANALYSIS_DO;
  readonly getItems = ANALYSIS_GET;
  readonly mapNodes = ANALYSIS_MAP;

  private readonly document = inject(DOCUMENT);
  private readonly map = viewChild.required<ElementRef<HTMLElement>>('map');

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || !motionAllowed(win)) return;
      zone.runOutsideAngular(() => {
        const map = this.map().nativeElement;
        const tl = new Timeline(win, this.document);
        const nodes = Array.from(map.querySelectorAll('.node'));
        const io = new IntersectionObserver(([en]) => {
          if (!en.isIntersecting) return;
          io.disconnect();
          nodes.forEach((n, i) => tl.at(200 + i * 450, () => n.classList.add('on')));
          tl.at(200 + nodes.length * 450 + 300, () => map.classList.add('fixes'));
        }, {threshold: .4});

        // Armed by the first scroll (like the page reveal), and only while the map is still
        // below the fold: a page that is never scrolled stays complete, nothing on screen blinks.
        const events = ['scroll', 'wheel', 'touchmove', 'keydown'];
        const arm = () => {
          events.forEach(t => win.removeEventListener(t, arm));
          if (map.getBoundingClientRect().top < win.innerHeight * .9) return;
          map.classList.add('run');
          io.observe(map);
        };
        events.forEach(t => win.addEventListener(t, arm, {passive: true}));
        destroyRef.onDestroy(() => {
          events.forEach(t => win.removeEventListener(t, arm));
          io.disconnect();
          tl.clear();
        });
      });
    });
  }
}
