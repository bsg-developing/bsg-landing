import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {CLIENT_LOGOS} from '../home.data';

/** "Companies that trust us": logos painted in the theme colour, so they read in both themes. */
@Component({
  selector: 'app-client-logos',
  imports: [TranslocoPipe],
  template: `
    <div class="vb-logos">
      <div class="wrap">
        <p>{{ 'home.hero.clients' | transloco }}</p>
        <ul>
          @for (l of logos; track l.cls) {
            <li><span class="lg" [class]="l.cls" [class.lg--mono]="l.mono" [class.lg--full]="!l.mono" role="img" [attr.aria-label]="l.name"></span></li>
          }
        </ul>
      </div>
    </div>
  `,
  styleUrl: './client-logos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientLogosComponent {
  readonly logos = CLIENT_LOGOS;
}
