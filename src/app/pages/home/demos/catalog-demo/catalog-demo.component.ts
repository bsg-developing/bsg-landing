import {ChangeDetectionStrategy, Component, ElementRef, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {SR_CARD} from '../../home.data';
import {LoopToggleComponent} from '../loop-toggle.component';
import {PlayOnView, Timeline} from '../play-on-view';

/**
 * Example for "Catalog content": a raw product card (article and two specs) turns into a finished
 * card. The product image draws itself (outline, then colour layers), then the descriptions appear one
 * language after another, then the check mark and the status. Texts are the real Secret Room card; the picture is a stand-in drawing.
 */
@Component({
  selector: 'app-catalog-demo',
  imports: [TranslocoPipe, LoopToggleComponent],
  template: `
    <figure class="sc-fig" #fig [attr.aria-label]="'home.catDemo.label' | transloco">
      <div class="sc-head"><span>{{ 'home.catDemo.head' | transloco }}</span><span>{{ 'home.catDemo.target' | transloco }}</span><app-loop-toggle [paused]="paused()" (toggle)="toggle()"/></div>
      <div class="top">
        <div class="img" #img aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <g class="fl">
              <rect x="26" y="44" width="68" height="62" rx="14" class="c-glass"/>
            </g>
            <g class="fl">
              <path d="M31 66h58v26a10 10 0 0 1-10 10H41a10 10 0 0 1-10-10z" class="c-honey"/>
              <circle cx="44" cy="80" r="2.2" class="c-sugar"/><circle cx="58" cy="88" r="1.8" class="c-sugar"/>
              <circle cx="73" cy="78" r="2.4" class="c-sugar"/><circle cx="66" cy="95" r="1.6" class="c-sugar"/>
            </g>
            <g class="fl">
              <rect x="22" y="28" width="76" height="18" rx="6" class="c-lid"/>
              <rect x="38" y="56" width="44" height="14" rx="3" class="c-label"/>
            </g>
            <path class="ln" pathLength="1" d="M26 58a14 14 0 0 1 14-14h40a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14H40a14 14 0 0 1-14-14z"/>
            <path class="ln" pathLength="1" d="M28 28h64a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6v-6a6 6 0 0 1 6-6z"/>
            <path class="ln" pathLength="1" d="M31 66c8 4 14-3 21 1s10 6 17 1 13-2 20 1"/>
            <path class="ln sp" pathLength="1" d="M100 16v10M95 21h10M14 54v8M10 58h8"/>
          </svg>
        </div>
        <dl class="raw">
          <div><dt>{{ 'home.catDemo.article' | transloco }}</dt><dd>{{ card.article }}</dd></div>
          <div><dt>{{ 'home.catDemo.type' | transloco }}</dt><dd>{{ 'home.catDemo.typeVal' | transloco }}</dd></div>
          <div><dt>{{ 'home.catDemo.scent' | transloco }}</dt><dd>{{ card.scent }}</dd></div>
        </dl>
      </div>
      @for (t of card.texts; track t.lang) {
        <div class="out sc-step" [attr.lang]="t.lang">
          <span class="lng" aria-hidden="true">{{ t.lang }}</span>
          <p><b>{{ t.title }}</b> {{ t.text }}</p>
        </div>
      }
      <div class="foot">
        <span class="sc-tag sc-step">{{ 'home.catDemo.check' | transloco }}</span>
        <span class="sc-status sc-step">{{ 'home.catDemo.status' | transloco }}</span>
      </div>
      <figcaption class="sc-cap">{{ 'home.catDemo.caption' | transloco }}</figcaption>
    </figure>
  `,
  styleUrl: './catalog-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogDemoComponent extends PlayOnView {
  readonly card = SR_CARD;
  private readonly fig = viewChild.required<ElementRef<HTMLElement>>('fig');
  private readonly img = viewChild.required<ElementRef<HTMLElement>>('img');

  protected frame(): HTMLElement {
    return this.fig().nativeElement;
  }

  protected arm(): void {
    const fig = this.fig().nativeElement;
    const img = this.img().nativeElement;
    fig.classList.add('run');
    img.classList.remove('on');
    [...Array.from(img.querySelectorAll('.fl')), ...Array.from(fig.querySelectorAll('.sc-step'))].forEach(el => el.classList.remove('on'));
  }

  /** Raw data → outline → colour layers → RU → RO → "specs match" → status. */
  protected play(tl: Timeline): number {
    const img = this.img().nativeElement;
    const layers = Array.from(img.querySelectorAll('.fl'));
    const steps = Array.from(this.fig().nativeElement.querySelectorAll('.sc-step'));
    tl.at(600, () => img.classList.add('on'));
    layers.forEach((l, i) => tl.at(2000 + i * 450, () => l.classList.add('on')));
    steps.forEach((s, i) => tl.at(3700 + i * 1100, () => s.classList.add('on')));
    return 3700 + (steps.length - 1) * 1100 + 900;
  }
}
