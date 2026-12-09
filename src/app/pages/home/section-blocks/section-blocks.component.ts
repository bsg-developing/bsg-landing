import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {NowrapRangesPipe} from '../../../core/pipes/nowrap-ranges.pipe';
import {LangRouteService} from '../../../core/services/lang-route.service';
import {CONTACT_FRAGMENT} from '../../../core/constants/menu-items';
import {Direction} from '../home.data';

/**
 * Text column of a direction section, built from its `blocks` (home.data.ts) in the given order,
 * so each section has its own composition while sharing one set of styles.
 */
@Component({
  selector: 'app-section-blocks',
  imports: [RouterLink, TranslocoPipe, NowrapRangesPipe],
  templateUrl: './section-blocks.component.html',
  styleUrl: './section-blocks.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionBlocksComponent {
  readonly lr = inject(LangRouteService);
  readonly contactFragment = CONTACT_FRAGMENT;

  readonly direction = input.required<Direction>();
  /** i18n prefix of the section texts */
  readonly prefix = computed(() => {
    const key = this.direction().key;
    return key === 'analysis' ? 'home.analysis' : 'home.services.' + key;
  });
}
