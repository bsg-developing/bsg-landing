import { CanMatchFn, Routes } from '@angular/router';
import {HomeComponent} from './pages/home/home.component';
import {NotfoundComponent} from './pages/notfound/notfound.component';
import {ServiceDetailComponent} from './pages/service-detail/service-detail.component';
import {SERVICES} from './core/constants/services';

export const SUPPORTED_LANGS = ['en', 'ru', 'ro'];

/** `:lang` matches only en/ru/ro (strictly lowercase); anything else falls through to the 404 catch-all. */
const supportedLangGuard: CanMatchFn = (_route, segments) =>
  SUPPORTED_LANGS.includes(segments[0]?.path);

/** `services/:slug` matches only known service slugs (strictly lowercase); unknown slugs fall through to 404. */
const knownServiceGuard: CanMatchFn = (_route, segments) => {
  const slug = segments[1]?.path;
  return SERVICES.some(s => s.slug === slug);
};

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'en',
    pathMatch: 'full'
  },
  {
    path: ':lang',
    canMatch: [supportedLangGuard],
    children: [
      { path: '', component: HomeComponent },
      { path: 'services/:slug', canMatch: [knownServiceGuard], component: ServiceDetailComponent },
      { path: '**', component: NotfoundComponent, data: { notFound: true } }
    ]
  },
  { path: '**', component: NotfoundComponent, data: { notFound: true } }
];
