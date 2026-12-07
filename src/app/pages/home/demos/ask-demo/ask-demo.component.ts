import {ChangeDetectionStrategy, Component, ElementRef, inject, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {LangRouteService} from '../../../../core/services/lang-route.service';
import {plainText, splitInto} from '../../../../core/utils/split-text';
import {DEMO_CHART} from '../../home.data';
import {LoopToggleComponent} from '../loop-toggle.component';
import {PlayOnView, Timeline} from '../play-on-view';

const START_MS = 900;
const CHAR_MS = 60;
/** Answer card in, bars grow, values and source fade in (see the styles). */
const ANSWER_MS = 1700;

/**
 * Example for "Data and reports": a question to business data and its answer, with sample numbers.
 * In view, in a loop, the question types itself, then the answer appears and the chart draws.
 */
@Component({
  selector: 'app-ask-demo',
  imports: [TranslocoPipe, LoopToggleComponent],
  templateUrl: './ask-demo.component.html',
  styleUrl: './ask-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AskDemoComponent extends PlayOnView {
  readonly chart = DEMO_CHART;
  private readonly lr = inject(LangRouteService);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');
  private readonly q = viewChild.required<ElementRef<HTMLElement>>('q');
  private readonly qsrc = viewChild.required<ElementRef<HTMLElement>>('qsrc');
  private readonly answer = viewChild.required<ElementRef<HTMLElement>>('answer');
  private fx: HTMLElement | null = null;
  private mo: MutationObserver | null = null;

  /** Sample values use the decimal separator of the page language. */
  num(v: number): string {
    const s = v.toFixed(1);
    return this.lr.lang() === 'en' ? s : s.replace('.', ',');
  }

  protected override setup(): void {
    const fx = this.document.createElement('span');
    fx.className = 'q-fx';
    fx.setAttribute('aria-hidden', 'true');
    this.fx = fx;
    this.build();
    // The question text is owned by Angular and changes with the language: rebuild the copy.
    this.mo = new MutationObserver(() => this.build());
    this.mo.observe(this.qsrc().nativeElement, {subtree: true, childList: true, characterData: true});
  }

  protected override teardown(): void {
    this.mo?.disconnect();
  }

  protected frame(): HTMLElement {
    return this.demo().nativeElement;
  }

  /** The typed copy is reused on every run: only its classes change. */
  protected arm(): void {
    this.demo().nativeElement.classList.add('run');
    this.answer().nativeElement.classList.remove('on');
    this.fx?.querySelectorAll('.ch').forEach(c => c.classList.remove('on'));
  }

  protected play(tl: Timeline): number {
    const ans = this.answer().nativeElement;
    // queried now: after a language change the copy is rebuilt with new spans
    const chars = Array.from(this.fx?.querySelectorAll('.ch') ?? []);
    chars.forEach(c => c.classList.remove('on'));
    chars.forEach((c, i) => tl.at(START_MS + i * CHAR_MS, () => c.classList.add('on')));
    const end = START_MS + chars.length * CHAR_MS + 600;
    tl.at(end, () => ans.classList.add('on'));
    return end + ANSWER_MS;
  }

  private build(): void {
    const q = this.q().nativeElement;
    const src = this.qsrc().nativeElement;
    if (!this.fx) return;
    splitInto(src, this.fx, 'chars');
    // the copy is complete after a rebuild: show it whole until the next play
    this.fx.querySelectorAll('.ch').forEach(c => c.classList.add('on'));
    q.setAttribute('aria-label', plainText(src));
    if (!this.fx.isConnected) q.appendChild(this.fx);
    q.classList.add('is-split');
  }
}
