import {Component, effect, ElementRef, inject, viewChild} from '@angular/core';
import {ReactiveFormsModule} from '@angular/forms';
import {NavigationEnd, Router} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {filter, map} from 'rxjs';
import {TranslocoPipe} from '@jsverse/transloco';
import {ContactFormService} from '../../core/services/contact-form.service';
import {CONTACT_FRAGMENT} from '../../core/constants/menu-items';

type Field = 'name' | 'phone' | 'email' | 'message';

/** Contact section: intro, direct contacts and the short form. Used on home and service pages. */
@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, TranslocoPipe],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.scss',
  providers: [ContactFormService],
})
export class ContactFormComponent {
  private readonly formService = inject(ContactFormService);
  readonly form = this.formService.contactForm;
  readonly status = this.formService.status;
  readonly contactId = CONTACT_FRAGMENT;
  private readonly done = viewChild<ElementRef<HTMLElement>>('done');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Move focus to the confirmation so screen readers and keyboard users land on it.
    effect(() => this.done()?.nativeElement.focus());

    // The router may keep this component when only the page changes (one service page to
    // another): start clean on a new path. Same-page anchor jumps (#contact) keep the state.
    const router = inject(Router);
    let path = pathOf(router.url);
    router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => pathOf(e.urlAfterRedirects)),
      takeUntilDestroyed(),
    ).subscribe(next => {
      if (next !== path) this.formService.reset();
      path = next;
    });
  }

  showError(field: Field): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || this.formService.submitted());
  }

  save(): void {
    this.formService.save();
    if (this.form.invalid) {
      // Move focus to the first field with an error.
      this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"], .ng-invalid:not(form)')?.focus();
    }
  }

  startOver(): void {
    this.formService.startOver();
  }
}

function pathOf(url: string): string {
  return (url || '/').split(/[?#]/)[0];
}
