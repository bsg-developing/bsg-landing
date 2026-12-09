import {Component, inject, Inject, Optional, PLATFORM_ID} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {SeoService} from '../../core/services/seo.service';
import {LangRouteService} from '../../core/services/lang-route.service';
import {isPlatformServer} from '@angular/common';

@Component({
  selector: 'app-notfound',
  imports: [
    RouterLink,
    TranslocoPipe
  ],
  templateUrl: './notfound.component.html',
  styleUrl: './notfound.component.scss'
})
export class NotfoundComponent {
  /** "Go to homepage" leads to the home page of the language in the URL (en for an unknown one) */
  readonly lr = inject(LangRouteService);
  private seoService = inject(SeoService);

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    @Optional() @Inject('RESPONSE') response: any
  ) {
    this.seoService.setNoIndexNoFollow();
    if (isPlatformServer(platformId) && response) {
      response.status(404);
    }
  }
}
