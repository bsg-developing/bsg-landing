import {afterNextRender, Component, inject} from '@angular/core';
import {DOCUMENT, ViewportScroller} from '@angular/common';
import {RouterOutlet} from '@angular/router';
import {HeaderComponent} from './layouts/header/header.component';
import {FooterComponent} from './layouts/footer/footer.component';
import {SeoService} from './core/services/seo.service';
import {motionAllowed} from './core/utils/motion';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [HeaderComponent, FooterComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private vs = inject(ViewportScroller);
  private seoService = inject(SeoService);
  private document = inject(DOCUMENT);

  constructor() {
    this.seoService.initializeMetaTags();
    this.vs.setOffset([0, 88]);

    // Motion flag for CSS: hidden/animated states exist only under html.js-anim,
    // so without JS or with prefers-reduced-motion the page is complete and static.
    afterNextRender(() => {
      if (motionAllowed(this.document.defaultView)) {
        this.document.documentElement.classList.add('js-anim');
      }
    });
  }
}
