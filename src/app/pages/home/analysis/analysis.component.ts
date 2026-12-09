import {ChangeDetectionStrategy, Component, ElementRef, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {LoopToggleComponent} from '../demos/loop-toggle.component';
import {PlayOnView, Timeline} from '../demos/play-on-view';
import {ANALYSIS, ANALYSIS_MAP, DIRECTIONS} from '../home.data';
import {SectionBlocksComponent} from '../section-blocks/section-blocks.component';

/**
 * Business analysis of processes: order first, automation second. How the review goes and what
 * the client keeps (blocks from home.data.ts), next to a sample process map. While on screen the map plays in a loop:
 * steps appear one by one, manual bottlenecks light up and the fix appears next to each.
 * Server HTML, the no-JS page and reduced motion show the final state.
 */
@Component({
  selector: 'app-home-analysis',
  imports: [TranslocoPipe, LoopToggleComponent, SectionBlocksComponent],
  templateUrl: './analysis.component.html',
  styleUrl: './analysis.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalysisComponent extends PlayOnView {
  readonly analysis = ANALYSIS;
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
