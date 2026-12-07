import {ChangeDetectionStrategy, Component, ElementRef, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {PlayOnView, Timeline} from '../play-on-view';

const STEPS = ['s1', 's2', 's3', 's4'];

/**
 * Example for "Back-office agents": an order arrives by e-mail, the agent's steps light up one by one
 * and the result waits for a person's approval. Sample data, signed as an illustration.
 */
@Component({
  selector: 'app-agent-demo',
  imports: [TranslocoPipe],
  template: `
    <figure class="sc-fig" #fig [attr.aria-label]="'home.agentDemo.label' | transloco">
      <div class="sc-head"><span>{{ 'home.agentDemo.head' | transloco }}</span><span>{{ 'home.agentDemo.target' | transloco }}</span></div>
      <div class="mail">
        <p class="meta"><span>{{ 'home.agentDemo.from' | transloco }}</span><b>{{ 'home.agentDemo.subject' | transloco }}</b></p>
        <p>{{ 'home.agentDemo.body' | transloco }}</p>
      </div>
      <ol class="steps">
        @for (s of steps; track s; let i = $index) {
          <li class="st sc-step">
            <span class="n" aria-hidden="true">{{ i + 1 }}</span>
            <span class="t">{{ 'home.agentDemo.' + s + '.t' | transloco }}</span>
            <span class="sc-tag" [class.sc-tag--warn]="s === 's2'">{{ 'home.agentDemo.' + s + '.tag' | transloco }}</span>
          </li>
        }
      </ol>
      <div class="foot sc-step"><span class="sc-status">{{ 'home.agentDemo.status' | transloco }}</span></div>
      <figcaption class="sc-cap">{{ 'home.demo.caption' | transloco }}</figcaption>
    </figure>
  `,
  styleUrl: './agent-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentDemoComponent extends PlayOnView {
  readonly steps = STEPS;
  private readonly fig = viewChild.required<ElementRef<HTMLElement>>('fig');

  protected play(tl: Timeline): number {
    const fig = this.fig().nativeElement;
    const steps = Array.from(fig.querySelectorAll('.sc-step'));
    fig.classList.add('run');
    steps.forEach(s => s.classList.remove('on'));
    steps.forEach((s, i) => tl.at(900 + i * 900, () => s.classList.add('on')));
    return 900 + steps.length * 900;
  }

  protected rest(): void {
    this.fig().nativeElement.classList.remove('run');
  }
}
