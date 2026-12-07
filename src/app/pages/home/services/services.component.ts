import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {ALSO_LINKS, DIRECTION_POINTS, DIRECTIONS} from '../home.data';

/** Four directions with "Learn more" links to the service pages, plus the "Also" line. */
@Component({
  selector: 'app-home-services',
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesComponent {
  readonly lr = inject(LangRouteService);
  readonly directions = DIRECTIONS;
  readonly points = DIRECTION_POINTS;
  readonly also = ALSO_LINKS;
}
