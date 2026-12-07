import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {STACK} from '../home.data';

/** One band with the technologies we work with. */
@Component({
  selector: 'app-home-stack',
  imports: [TranslocoPipe],
  template: `
    <section class="vb-stack" aria-labelledby="stack-title">
      <div class="wrap vb-stack__in">
        <h2 class="kicker" id="stack-title">{{ 'home.stack.title' | transloco }}</h2>
        <ul class="b-stack">
          @for (t of stack; track t) {
            <li>{{ t }}</li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .vb-stack { border-block: 1px solid var(--line); background: var(--surface); }
    .vb-stack__in { display: grid; gap: 12px; padding-block: 32px; }
    .kicker { font-weight: 400; }
    .b-stack {
      display: flex; flex-wrap: wrap;
      font-family: var(--font-mono); font-size: 14.5px; line-height: 2; color: var(--text);
    }
    .b-stack li:not(:last-child)::after { content: "·"; color: var(--faint); margin: 0 10px; }
    @media (min-width: 1000px) {
      .vb-stack__in { grid-template-columns: 160px minmax(0, 1fr); gap: 32px; align-items: baseline; padding-block: 40px; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StackComponent {
  readonly stack = STACK;
}
