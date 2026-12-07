import {ChangeDetectionStrategy, Component, ElementRef, inject, viewChild} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {LoopToggleComponent} from '../demos/loop-toggle.component';
import {PlayOnView, Timeline} from '../demos/play-on-view';
import {ANALYSIS_DO, ANALYSIS_GET, ANALYSIS_MAP, DIRECTIONS} from '../home.data';

/**
 * Business analysis of processes: order first, automation second. What we do before writing code
 * and what the client gets, next to a sample process map. While on screen the map plays in a loop:
 * steps appear one by one, manual bottlenecks light up and the fix appears next to each.
 * Server HTML, the no-JS page and reduced motion show the final state.
 */
@Component({
  selector: 'app-home-analysis',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe, LoopToggleComponent],
  templateUrl: './analysis.component.html',
  styleUrl: './analysis.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalysisComponent extends PlayOnView {
  readonly lr = inject(LangRouteService);
  readonly contactFragment = CONTACT_FRAGMENT;
  readonly doItems = ANALYSIS_DO;
  readonly getItems = ANALYSIS_GET;
  readonly mapNodes = ANALYSIS_MAP;
  readonly num = DIRECTIONS.findIndex(d => d.key === 'analysis') + 1;

  private readonly map = viewChild.required<ElementRef<HTMLElement>>('map');

  protected frame(): HTMLElement {
    return this.map().nativeElement;
  }

  protected arm(): void {
    const map = this.map().nativeElement;
    map.classList.remove('fixes');
    map.querySelectorAll('.node').forEach(n => n.classList.remove('on'));
    map.classList.add('run');
  }

  protected play(tl: Timeline): number {
    const map = this.map().nativeElement;
    const nodes = Array.from(map.querySelectorAll('.node'));
    nodes.forEach((n, i) => tl.at(400 + i * 800, () => n.classList.add('on')));
    const end = 400 + nodes.length * 800 + 300;
    tl.at(end, () => map.classList.add('fixes'));
    // the last fix appears .5 s later and takes .5 s
    return end + 1100;
  }

  protected override rest(): void {
    this.map().nativeElement.classList.remove('run', 'fixes');
  }
}
