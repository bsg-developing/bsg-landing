import {ChangeDetectionStrategy, Component, ElementRef, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {LoopToggleComponent} from '../loop-toggle.component';
import {PlayOnView, Timeline} from '../play-on-view';

const ROWS = ['r1', 'r2', 'r3', 'r4'];

/**
 * Example for "Documents and accounting": a supplier invoice is scanned, the recognised fields fill in one by one
 * and the draft goods receipt ends "ready for review". Sample data, signed as an illustration.
 */
@Component({
  selector: 'app-doc-demo',
  imports: [TranslocoPipe, LoopToggleComponent],
  template: `
    <figure class="sc-fig" #fig [attr.aria-label]="'home.docDemo.label' | transloco">
      <div class="sc-head"><span>{{ 'home.docDemo.file' | transloco }}</span><span>{{ 'home.docDemo.target' | transloco }}</span><app-loop-toggle [paused]="paused()" (toggle)="toggle()"/></div>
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

  protected frame(): HTMLElement {
    return this.fig().nativeElement;
  }

  protected arm(): void {
    const fig = this.fig().nativeElement;
    fig.classList.add('run');
    this.src().nativeElement.classList.remove('scan');
    fig.querySelectorAll('.sc-step').forEach(s => s.classList.remove('on'));
  }

  /** Scan runs down the invoice, then the fields fill in one by one and the draft ends "ready for review". */
  protected play(tl: Timeline): number {
    const steps = Array.from(this.fig().nativeElement.querySelectorAll('.sc-step'));
    tl.at(500, () => this.src().nativeElement.classList.add('scan'));
    steps.forEach((s, i) => tl.at(2000 + i * 950, () => s.classList.add('on')));
    return 2000 + (steps.length - 1) * 950 + 900;
  }

  protected override rest(): void {
    super.rest();
    this.src().nativeElement.classList.remove('scan');
  }
}
