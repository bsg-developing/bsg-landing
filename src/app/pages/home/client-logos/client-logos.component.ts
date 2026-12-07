import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {CLIENT_LOGOS, STATS} from '../home.data';

/**
 * "Companies that trust us" band right under the first screen, with the studio's counters.
 * Logos are painted in the theme colour (vector ones through a mask, raster ones through
 * a filter), so they read in both themes.
 */
@Component({
  selector: 'app-client-logos',
  imports: [TranslocoPipe],
  template: `
    <section class="vb-logos" aria-labelledby="clients-title">
      <div class="wrap in">
        <div class="head">
          <h2 id="clients-title">{{ 'home.hero.clients' | transloco }}</h2>
          <dl class="stats" [attr.aria-label]="'home.stats.label' | transloco">
            @for (s of stats; track s.key) {
              <div><dt>{{ 'home.stats.' + s.key | transloco }}</dt><dd>{{ s.value }}+</dd></div>
            }
          </dl>
        </div>
        <ul class="grid">
          @for (l of logos; track l.cls) {
            <li><span class="lg" [class]="l.cls" [class.lg--mono]="l.mono" [class.lg--full]="!l.mono" role="img" [attr.aria-label]="l.name"></span></li>
          }
        </ul>
      </div>
    </section>
  `,
  styleUrl: './client-logos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientLogosComponent {
  readonly logos = CLIENT_LOGOS;
  readonly stats = STATS;
}
