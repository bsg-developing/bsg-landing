import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {ALSO_LINKS, DIRECTIONS, MVP} from '../home.data';
import {SectionBlocksComponent} from '../section-blocks/section-blocks.component';

/**
 * MVP and custom development: an offer without an illustration, one card with the heading on one side
 * and the text (blocks from home.data.ts) on the other, plus the "Also" line of other services.
 */
@Component({
  selector: 'app-home-mvp',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe, SectionBlocksComponent],
  template: `
    <section class="vb-sec" id="dir-mvp" aria-labelledby="dir-mvp-title">
      <div class="wrap">
        <div class="b-mvp">
          <div class="head">
            <p class="kicker">0{{ num }} · {{ 'home.services.mvp.kicker' | transloco }}</p>
            <h2 id="dir-mvp-title" [innerHTML]="'home.services.mvp.title' | transloco | nowrapRanges"></h2>
          </div>
          <app-section-blocks [direction]="mvp"/>
        </div>

        <p class="b-also">
          <b>{{ 'home.services.also' | transloco }}</b>
          @for (a of also; track a.key; let last = $last) {
            <a class="ulink" [routerLink]="lr.home() + '/services/' + a.slug">{{ 'home.services.alsoLinks.' + a.key | transloco }}</a>{{ last ? '.' : ',' }}
          }
        </p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .b-mvp {
      display: grid; gap: 28px; padding: 28px; border-radius: 24px;
      background: var(--surface); border: 1px solid var(--line); box-shadow: var(--card-shadow);
    }
    .head { display: grid; gap: 16px; align-content: start; justify-items: start; min-width: 0; }
    h2 {
      font-family: var(--font-display); font-weight: 500; font-size: clamp(2rem, 1.3rem + 2.4vw, 3.25rem);
      line-height: 1.04; letter-spacing: -.04em; overflow-wrap: break-word;
    }
    .b-also { margin-top: 24px; color: var(--muted); }
    .b-also b { color: var(--text); font-weight: 500; margin-right: 4px; }
    @media (min-width: 1000px) {
      .b-mvp { grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: 72px; padding: 48px; align-items: center; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpComponent {
  readonly lr = inject(LangRouteService);
  readonly mvp = MVP;
  readonly num = DIRECTIONS.indexOf(MVP) + 1;
  readonly also = ALSO_LINKS;
}
