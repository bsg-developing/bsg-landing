import {ChangeDetectionStrategy, Component} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';
import {STACK_GROUPS} from '../home.data';

/** Technologies we work with, grouped by purpose. */
@Component({
  selector: 'app-home-stack',
  imports: [TranslocoPipe],
  template: `
    <section class="vb-sec vb-stack" id="stack" aria-labelledby="stack-title">
      <div class="wrap">
        <div class="vb-sec__head">
          <p class="kicker">{{ 'home.stack.kicker' | transloco }}</p>
          <h2 id="stack-title">{{ 'home.stack.title' | transloco }}</h2>
        </div>
        <div class="b-groups">
          @for (g of groups; track g.key) {
            <div class="b-group">
              <h3>{{ 'home.stack.groups.' + g.key | transloco }}</h3>
              <ul>
                @for (t of g.items; track t) {
                  <li>{{ t }}</li>
                }
              </ul>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .vb-stack { border-block: 1px solid var(--line); background: var(--surface); }
    .b-groups { display: grid; gap: 28px 24px; }
    @media (min-width: 700px) { .b-groups { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 1100px) { .b-groups { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
    .b-group { display: grid; gap: 12px; align-content: start; padding-top: 16px; border-top: 1px solid var(--line-2); }
    h3 { font-family: var(--font-mono); font-size: 13px; font-weight: 500; color: var(--link); letter-spacing: .02em; }
    ul { display: flex; flex-wrap: wrap; gap: 8px; }
    li {
      padding: 8px 16px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--bg);
      font-family: var(--font-display); font-size: 1.125rem; font-weight: 500; line-height: 1.3; color: var(--text);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StackComponent {
  readonly groups = STACK_GROUPS;
}
