import {ChangeDetectionStrategy, Component, ElementRef, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {PlayOnView, Timeline} from '../play-on-view';

const ROWS = ['r1', 'r2', 'r3', 'r4'];

/**
 * Example for "Documents and accounting": a supplier invoice is scanned, the recognised fields fill in one by one
 * and the draft goods receipt ends "ready for review". Sample data, signed as an illustration.
 */
@Component({
  selector: 'app-doc-demo',
  imports: [TranslocoPipe],
  template: `
    <figure class="sc-fig" #fig [attr.aria-label]="'home.docDemo.label' | transloco">
      <div class="sc-head"><span>{{ 'home.docDemo.file' | transloco }}</span><span>{{ 'home.docDemo.target' | transloco }}</span></div>
      <div class="src" #src>
        <b>{{ 'home.docDemo.srcHead' | transloco }}</b>
        <span>{{ 'home.docDemo.l1' | transloco }}</span>
        <span>{{ 'home.docDemo.l2' | transloco }}</span>
        <span>{{ 'home.docDemo.l3' | transloco }}</span>
      </div>
      <dl class="rows">
        @for (r of rows; track r) {
          <div class="row sc-step">
            <dt>{{ 'home.docDemo.' + r + '.dt' | transloco }}</dt>
            <dd>{{ 'home.docDemo.' + r + '.dd' | transloco }}</dd>
            <span class="sc-tag" [class.sc-tag--warn]="r === 'r3'">{{ 'home.docDemo.' + r + '.tag' | transloco }}</span>
          </div>
        }
      </dl>
      <div class="foot sc-step">
        <span class="tot">{{ 'home.docDemo.total' | transloco }}</span>
        <span class="sc-status">{{ 'home.docDemo.status' | transloco }}</span>
      </div>
      <figcaption class="sc-cap">{{ 'home.demo.caption' | transloco }}</figcaption>
    </figure>
  `,
  styleUrl: './doc-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocDemoComponent extends PlayOnView {
  readonly rows = ROWS;
  private readonly fig = viewChild.required<ElementRef<HTMLElement>>('fig');
  private readonly src = viewChild.required<ElementRef<HTMLElement>>('src');

  protected play(tl: Timeline): number {
    const fig = this.fig().nativeElement;
    const src = this.src().nativeElement;
    const steps = Array.from(fig.querySelectorAll('.sc-step'));
    fig.classList.add('run');
    src.classList.remove('scan');
    steps.forEach(s => s.classList.remove('on'));
    tl.at(400, () => src.classList.add('scan'));
    steps.forEach((s, i) => tl.at(1500 + i * 650, () => s.classList.add('on')));
    return 1500 + steps.length * 650;
  }

  protected rest(): void {
    this.fig().nativeElement.classList.remove('run');
    this.src().nativeElement.classList.remove('scan');
  }
}
