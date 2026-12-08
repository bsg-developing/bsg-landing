import {ChangeDetectionStrategy, Component, input, output} from '@angular/core';
import {TranslocoPipe} from '@jsverse/transloco';

/**
 * Pause / play button of a looping illustration, in the corner of its header (`.sc-head`).
 * Shown only while the illustration loops (`.sc-loop`, set in the browser when motion is allowed):
 * without JS and with reduced motion there is no loop and no button. A toggle: the name stays
 * "Pause the example" and `aria-pressed` tells whether it is paused; the tooltip says what a click does.
 */
@Component({
  selector: 'app-loop-toggle',
  imports: [TranslocoPipe],
  template: `
    <button type="button" class="tg" [attr.aria-pressed]="paused()" [attr.aria-label]="'home.demos.pause' | transloco"
            [attr.title]="(paused() ? 'home.demos.play' : 'home.demos.pause') | transloco" (click)="toggle.emit()">
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        @if (paused()) {
          <path d="M5 3.2v9.6L12.6 8z" class="f"/>
        } @else {
          <path d="M5.5 3.5v9M10.5 3.5v9"/>
        }
      </svg>
    </button>
  `,
  styles: `
    :host { display: none; position: absolute; top: -13px; right: -12px; }
    :host-context(.sc-loop) { display: block; }
    .tg {
      display: grid; place-items: center; width: 44px; height: 44px; padding: 0;
      border: 0; border-radius: 50%; background: none; color: var(--muted); cursor: pointer;
      transition: color .2s, background-color .2s;
    }
    .tg:hover { color: var(--text); background: var(--surface-2); }
    svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
    .f { fill: currentColor; stroke-linejoin: round; stroke-width: 1.5; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoopToggleComponent {
  readonly paused = input(false);
  readonly toggle = output<void>();
}
