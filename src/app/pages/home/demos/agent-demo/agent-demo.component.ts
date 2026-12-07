import {ChangeDetectionStrategy, Component, ElementRef, viewChild} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {LoopToggleComponent} from '../loop-toggle.component';
import {PlayOnView, Timeline} from '../play-on-view';

const STEPS = ['s1', 's2', 's3', 's4'];

/**
 * Example for "Back-office agents": an order arrives by e-mail, the agent's steps light up one by one
 * and the result waits for a person's approval. Sample data, signed as an illustration.
 */
@Component({
  selector: 'app-agent-demo',
  imports: [TranslocoPipe, LoopToggleComponent],
  template: `
    <figure class="sc-fig" #fig [attr.aria-label]="'home.agentDemo.label' | transloco">
      <div class="sc-head"><span>{{ 'home.agentDemo.head' | transloco }}</span><span>{{ 'home.agentDemo.target' | transloco }}</span><app-loop-toggle [paused]="paused()" (toggle)="toggle()"/></div>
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

  protected frame(): HTMLElement {
    return this.fig().nativeElement;
  }

  protected arm(): void {
    const fig = this.fig().nativeElement;
    fig.classList.add('run');
    fig.querySelectorAll('.sc-step').forEach(s => s.classList.remove('on'));
  }

  /** The e-mail is there from the start; the agent's steps light up one by one, then the status. */
  protected play(tl: Timeline): number {
    const steps = Array.from(this.fig().nativeElement.querySelectorAll('.sc-step'));
    steps.forEach((s, i) => tl.at(1000 + i * 1150, () => s.classList.add('on')));
    return 1000 + (steps.length - 1) * 1150 + 900;
  }
}
