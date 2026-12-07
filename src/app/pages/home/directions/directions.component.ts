import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {DEMO_DIRECTIONS, DIRECTION_POINTS} from '../home.data';
import {AskDemoComponent} from '../demos/ask-demo/ask-demo.component';
import {DocDemoComponent} from '../demos/doc-demo/doc-demo.component';
import {CatalogDemoComponent} from '../demos/catalog-demo/catalog-demo.component';
import {AgentDemoComponent} from '../demos/agent-demo/agent-demo.component';

/**
 * One section per direction: the offer (problem → what we do → what you get → next step) next to
 * its illustration. Sides alternate on wide screens; on phones the illustration follows its text.
 * The wrapper carries the `services` anchor of the main menu.
 */
@Component({
  selector: 'app-home-directions',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe, AskDemoComponent, DocDemoComponent, CatalogDemoComponent, AgentDemoComponent],
  templateUrl: './directions.component.html',
  styleUrl: './directions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DirectionsComponent {
  readonly lr = inject(LangRouteService);
  readonly directions = DEMO_DIRECTIONS;
  readonly points = DIRECTION_POINTS;
  readonly contactFragment = CONTACT_FRAGMENT;
}
