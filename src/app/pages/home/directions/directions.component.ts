import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {DEMO_DIRECTIONS} from '../home.data';
import {SectionBlocksComponent} from '../section-blocks/section-blocks.component';
import {AskDemoComponent} from '../demos/ask-demo/ask-demo.component';
import {DocDemoComponent} from '../demos/doc-demo/doc-demo.component';
import {CatalogDemoComponent} from '../demos/catalog-demo/catalog-demo.component';
import {AgentDemoComponent} from '../demos/agent-demo/agent-demo.component';

/**
 * One section per direction: its text, composed from the direction's blocks, next to
 * its illustration. Sides alternate on wide screens; on phones the illustration follows its text.
 * The wrapper carries the `services` anchor of the main menu.
 */
@Component({
  selector: 'app-home-directions',
  imports: [TranslocoPipe, SectionBlocksComponent, AskDemoComponent, DocDemoComponent, CatalogDemoComponent, AgentDemoComponent],
  templateUrl: './directions.component.html',
  styleUrl: './directions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DirectionsComponent {
  readonly directions = DEMO_DIRECTIONS;
}
