import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {ALSO_LINKS, DIRECTION_POINTS, DIRECTIONS, MVP, MVP_STEPS} from '../home.data';

/**
 * MVP and custom development: an offer without an illustration (a short three-step outline of the work
 * fills the text column instead), plus the "Also" line of other services.
 */
@Component({
  selector: 'app-home-mvp',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
  template: `
    <section class="vb-sec" id="dir-mvp" aria-labelledby="dir-mvp-title">
      <div class="wrap">
        <div class="b-mvp">
          <div class="head">
            <p class="kicker">0{{ num }} · {{ 'home.services.mvp.kicker' | transloco }}</p>
            <h2 id="dir-mvp-title" [innerHTML]="'home.services.mvp.title' | transloco | nowrapRanges"></h2>
            <p class="pain">{{ 'home.services.mvp.pain' | transloco }}</p>
            <div class="steps">
              <p class="steps__label" id="mvp-steps">{{ 'home.services.mvp.steps.label' | transloco }}</p>
              <ol aria-labelledby="mvp-steps">
                @for (s of steps; track s; let i = $index) {
                  <li>
                    <span class="dot" aria-hidden="true">{{ i + 1 }}</span>
                    <b>{{ 'home.services.mvp.steps.' + s + '.t' | transloco }}</b>
                    <span>{{ 'home.services.mvp.steps.' + s + '.d' | transloco }}</span>
                  </li>
                }
              </ol>
            </div>
          </div>
          <div class="body">
            <dl class="vb-flow">
              <div><dt>{{ 'home.services.do' | transloco }}</dt><dd>{{ 'home.services.mvp.do' | transloco }}</dd></div>
              <div class="get"><dt>{{ 'home.services.get' | transloco }}</dt><dd>{{ 'home.services.mvp.get' | transloco }}</dd></div>
            </dl>
            <ul class="vb-pts">
              @for (p of points; track p) {
                <li>{{ 'home.services.mvp.' + p | transloco }}</li>
              }
            </ul>
            <p class="next">{{ 'home.services.mvp.next' | transloco }}</p>
            <div class="acts">
              <a class="btn" [routerLink]="lr.home()" [fragment]="contactFragment">
                {{ 'home.services.mvp.cta' | transloco }} <span class="arr" aria-hidden="true">→</span>
              </a>
              <a class="ulink" [routerLink]="lr.home() + '/services/' + mvp.slug">
                {{ 'home.services.learnMore' | transloco }}<span class="sr-only">: {{ 'home.services.mvp.kicker' | transloco }}</span>
              </a>
            </div>
          </div>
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
    .head, .body { display: grid; gap: 16px; align-content: start; justify-items: start; min-width: 0; }
    h2 {
      font-family: var(--font-display); font-weight: 500; font-size: clamp(2rem, 1.3rem + 2.4vw, 3.25rem);
      line-height: 1.04; letter-spacing: -.04em; overflow-wrap: break-word;
    }
    .pain { font-size: 1.125rem; color: var(--muted); }
    .steps { width: 100%; margin-top: 8px; padding-top: 20px; border-top: 1px solid var(--line); }
    .steps__label { font-family: var(--font-mono); font-size: 13px; color: var(--muted); margin-bottom: 14px; }
    .steps ol { list-style: none; display: grid; gap: 14px; }
    .steps li {
      position: relative; display: grid; grid-template-columns: 28px minmax(0, 1fr); column-gap: 14px;
      b { font-weight: 600; }
      span:last-child { grid-column: 2; font-size: 14.5px; color: var(--muted); }
    }
    .steps li:not(:last-child)::after {
      content: ""; position: absolute; left: 13.5px; top: 32px; bottom: -10px; width: 1px; background: var(--line-2);
    }
    .dot {
      grid-row: span 2; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%;
      font-family: var(--font-mono); font-size: 12.5px; color: var(--link);
      border: 1px solid rgba(var(--accent-rgb), .35); background: rgba(var(--accent-rgb), .08);
    }
    .next { font-weight: 600; }
    .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 24px; }
    .b-also { margin-top: 24px; color: var(--muted); }
    .b-also b { color: var(--text); font-weight: 500; margin-right: 4px; }
    @media (min-width: 1000px) {
      .b-mvp { grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: 72px; padding: 48px; }
      .b-mvp { align-items: center; }
      .steps ol { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
      .steps li { grid-template-columns: minmax(0, 1fr); row-gap: 4px; align-content: start; }
      .steps li span:last-child { grid-column: 1; font-size: 14px; }
      .dot { grid-row: auto; margin-bottom: 6px; }
      .steps li:not(:last-child)::after { left: 38px; right: -6px; top: 13.5px; bottom: auto; width: auto; height: 1px; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpComponent {
  readonly lr = inject(LangRouteService);
  readonly mvp = MVP;
  readonly num = DIRECTIONS.indexOf(MVP) + 1;
  readonly points = DIRECTION_POINTS;
  readonly steps = MVP_STEPS;
  readonly also = ALSO_LINKS;
  readonly contactFragment = CONTACT_FRAGMENT;
}
