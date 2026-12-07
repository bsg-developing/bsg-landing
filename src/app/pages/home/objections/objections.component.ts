import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {OBJECTIONS} from '../home.data';

/**
 * Typical doubts before the first step, answered with facts already on the page.
 * Native <details>: works without JS, answers are in the server HTML.
 */
@Component({
  selector: 'app-home-objections',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
  template: `
    <section class="vb-sec" id="objections" aria-labelledby="objections-title">
      <div class="wrap">
        <div class="vb-sec__head">
          <p class="kicker">{{ 'home.objections.kicker' | transloco }}</p>
          <h2 id="objections-title">{{ 'home.objections.title' | transloco }}</h2>
        </div>
        <ul class="b-faq">
          @for (o of items; track o) {
            <li>
              <details>
                <summary>{{ 'home.objections.' + o + '.q' | transloco }}</summary>
                <p [innerHTML]="'home.objections.' + o + '.a' | transloco | nowrapRanges"></p>
              </details>
            </li>
          }
        </ul>
        <p class="next">
          {{ 'home.objections.next' | transloco }}
          <a class="ulink" [routerLink]="lr.home()" [fragment]="contactFragment">
            {{ 'home.objections.cta' | transloco }} <span class="arr" aria-hidden="true">→</span>
          </a>
        </p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .b-faq { display: grid; max-width: 52em; border-top: 1px solid var(--line); }
    li { border-bottom: 1px solid var(--line); }
    summary {
      position: relative; display: flex; align-items: center; min-height: 64px; padding: 14px 48px 14px 0;
      font-family: var(--font-display); font-size: 1.25rem; font-weight: 500; letter-spacing: -.015em;
      line-height: 1.3; cursor: pointer; list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    summary::after {
      content: "+"; position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
      font-family: var(--font-mono); font-size: 1.5rem; color: var(--link); transition: transform .3s var(--ease);
    }
    details[open] summary::after { transform: translateY(-50%) rotate(45deg); }
    summary:hover { color: var(--link); }
    details p { padding: 0 48px 20px 0; color: var(--muted); max-width: 44em; }
    .next { margin-top: 28px; display: flex; flex-wrap: wrap; align-items: center; gap: 0 12px; }
    .arr { margin-left: 6px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObjectionsComponent {
  readonly lr = inject(LangRouteService);
  readonly items = OBJECTIONS;
  readonly contactFragment = CONTACT_FRAGMENT;
}
