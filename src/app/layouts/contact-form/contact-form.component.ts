import {Component, effect, ElementRef, inject, viewChild} from '@angular/core';
import {ReactiveFormsModule} from '@angular/forms';
import {TranslocoPipe} from '@jsverse/transloco';
import {ContactFormService} from '../../core/services/contact-form.service';
import {CONTACT_FRAGMENT} from '../../core/constants/menu-items';

type Field = 'name' | 'email' | 'message';

/** Contact section: intro, direct contacts and the short form. Used on home and service pages. */
@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, TranslocoPipe],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.scss'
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
