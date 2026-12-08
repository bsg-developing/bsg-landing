import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {TranslocoPipe} from '@jsverse/transloco';
import {SERVICES} from '../../core/constants/services';
import {CONTACT_FRAGMENT, MENU_ITEMS} from '../../core/constants/menu-items';
import {LangRouteService} from '../../core/services/lang-route.service';

type Service = (typeof SERVICES)[number];

@Component({
  selector: 'app-footer',
  imports: [TranslocoPipe, RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  readonly lr = inject(LangRouteService);
  readonly menuItems = MENU_ITEMS;
  readonly contactFragment = CONTACT_FRAGMENT;
  readonly footerServices = SERVICES;
  /** End of the copyright range; the prerendered pages are rebuilt on every release. */
  readonly year = new Date().getFullYear();

  serviceTitle(service: Service): string {
    const lang = this.lr.lang();
    if (lang === 'ro') return service.titleRo ?? service.title;
    if (lang === 'ru') return service.title ?? '';
    return service.titleEng ?? service.title;
  }
}
