import {afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, viewChild} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {motionAllowed} from '../../../core/utils/motion';
import {playOnView} from '../demos/play-on-view';
import {ANALYSIS_DO, ANALYSIS_GET, ANALYSIS_MAP, DIRECTIONS} from '../home.data';

/**
 * Business analysis of processes: order first, automation second. What we do before writing code
 * and what the client gets, next to a sample process map. The map plays once when it comes into
 * view: steps appear one by one, manual bottlenecks light up and the fix appears next to each.
 * Server HTML, the no-JS page and reduced motion show the final state.
 */
@Component({
  selector: 'app-home-analysis',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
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
  readonly num = DIRECTIONS.findIndex(d => d.key === 'analysis') + 1;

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
        const nodes = Array.from(map.querySelectorAll('.node'));
        const stop = playOnView(win, this.document, map, tl => {
          map.classList.remove('fixes');
          nodes.forEach(n => n.classList.remove('on'));
          map.classList.add('run');
          nodes.forEach((n, i) => tl.at(200 + i * 450, () => n.classList.add('on')));
          const end = 200 + nodes.length * 450 + 300;
          tl.at(end, () => map.classList.add('fixes'));
          return end;
        }, () => map.classList.remove('run', 'fixes'));
        destroyRef.onDestroy(stop);
      });
    });
  }
}
