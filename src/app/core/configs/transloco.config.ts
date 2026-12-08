import { Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { from, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

/**
 * Browser loader. Translations are bundled as lazy chunks with a content hash in the file name,
 * so a changed translation never comes from a stale browser cache (static files are cached for a year).
 */
@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  getTranslation(lang: string) {
    return from(import(`../../../assets/i18n/${lang}.json`)).pipe(
      map(m => (m.default ?? m) as Translation),
      catchError(() => {
        console.error(`Error loading translation file for language: ${lang}`);
        return of({});
      })
    );
  }
}
