import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {PRICES} from '../home.data';

/** Starting prices ("from"), each tied to its direction and linked to the service page, then the call to ask for a quote. */
@Component({
  selector: 'app-home-pricing',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
  template: `
    <section class="vb-sec" id="pricing" aria-labelledby="pricing-title">
      <div class="wrap">
        <div class="vb-sec__head">
          <p class="kicker">{{ 'home.pricing.kicker' | transloco }}</p>
          <h2 id="pricing-title">{{ 'home.pricing.title' | transloco }}</h2>
          <p>{{ 'home.pricing.lead' | transloco }}</p>
        </div>
        <ul class="b-prices">
          @for (p of prices; track p.key) {
            <li class="b-price">
              <p class="dir">{{ 'home.pricing.items.' + p.key + '.dir' | transloco }}</p>
              <h3>{{ 'home.pricing.items.' + p.key + '.name' | transloco }}</h3>
              <p class="desc">{{ 'home.pricing.items.' + p.key + '.desc' | transloco }}</p>
              <p class="price">
                <span class="from">{{ 'home.pricing.from' | transloco }}</span> €{{ p.price }}
                @if (p.term) {
                  <span class="term">· <span [innerHTML]="'home.pricing.items.' + p.key + '.term' | transloco | nowrapRanges"></span></span>
                }
              </p>
              <a class="ulink" [routerLink]="lr.home() + '/services/' + p.slug">
                {{ 'home.pricing.more' | transloco }}<span class="sr-only">: {{ 'home.pricing.items.' + p.key + '.name' | transloco }}</span>
              </a>
            </li>
          }
        </ul>
        <p class="note">{{ 'home.pricing.note' | transloco }}</p>
        <a class="btn btn--primary" [routerLink]="lr.home()" [fragment]="contactFragment">
          {{ 'home.pricing.cta' | transloco }} <span class="arr" aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .b-prices { display: grid; gap: 16px; }
    @media (min-width: 700px) { .b-prices { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 1100px) { .b-prices { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    .b-price {
      display: flex; flex-direction: column; gap: 10px; min-width: 0;
      padding: 28px; border-radius: 24px;
      background: var(--surface); border: 1px solid var(--line); box-shadow: var(--card-shadow);
    }
    .b-price:first-child { border-color: var(--lead-line); background: linear-gradient(var(--lead-top), var(--surface) 60%); }
    .dir { font-family: var(--font-mono); font-size: 12.5px; color: var(--link); }
    h3 { font-family: var(--font-display); font-weight: 500; font-size: 1.625rem; line-height: 1.1; letter-spacing: -.03em; }
    .desc { color: var(--muted); font-size: 1rem; }
    .price {
      margin-top: auto; padding-top: 12px;
      font-family: var(--font-display); font-size: 2.25rem; font-weight: 500; line-height: 1.1;
      letter-spacing: -.03em; font-variant-numeric: tabular-nums;
    }
    .from, .term { font-family: var(--font-body); font-size: 1rem; font-weight: 500; letter-spacing: 0; color: var(--muted); }
    .ulink { align-self: flex-start; }
    .note { margin: 24px 0 20px; color: var(--muted); font-size: .9375rem; max-width: 52em; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingComponent {
  readonly lr = inject(LangRouteService);
  readonly prices = PRICES;
  readonly contactFragment = CONTACT_FRAGMENT;
}
