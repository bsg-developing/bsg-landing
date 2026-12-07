import {inject, Injectable, signal} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {CustomerRequest} from '../interfaces/customer';

export type ContactFormStatus = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Short contact form: name, work e-mail, message. No phone.
 * Not a root service: ContactFormComponent provides its own instance, so the form state
 * (values, "sent", errors) belongs to one form on one page.
 */
@Injectable()
export class ContactFormService {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://api.solterprise.com/api/customer-requests';

  readonly status = signal<ContactFormStatus>('idle');
  /** true after the first submit attempt: errors are shown for every invalid field */
  readonly submitted = signal(false);

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    message: ['', [Validators.required, Validators.maxLength(5000)]]
  });

  save(): void {
    if (this.status() === 'sending') return;
    this.submitted.set(true);
    this.contactForm.markAllAsTouched();
    if (this.contactForm.invalid) return;

    const {name, email, message} = this.contactForm.getRawValue();
    // The API keeps its current contract: lastName, phone and companyName are sent empty.
    const request: CustomerRequest = {
      customer: {
        firstName: name.trim(),
        lastName: '',
        email: email.trim(),
        phone: '',
        companyName: ''
      },
      message: message.trim()
    };

    this.status.set('sending');
    this.createRequest(request).subscribe({
      next: () => {
        this.contactForm.reset();
        this.submitted.set(false);
        this.status.set('sent');
      },
      error: () => this.status.set('error')
    });
  }

  /** Back to the form after a successful send. */
  startOver(): void {
    this.status.set('idle');
  }

  /** Clean form, as on first open (another page reuses the same component). */
  reset(): void {
    if (this.status() === 'sending') return;
    this.contactForm.reset();
    this.submitted.set(false);
    this.status.set('idle');
  }

  createRequest(data: CustomerRequest): Observable<unknown> {
    return this.http.post(this.apiUrl, data);
  }
}
