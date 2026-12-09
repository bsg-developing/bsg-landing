import {inject, Injectable, signal} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {CustomerRequest} from '../interfaces/customer';

export type ContactFormStatus = 'idle' | 'sending' | 'sent' | 'error';

/** Digits with an optional leading +, spaces, dashes, dots and brackets; 7–20 characters. */
export const PHONE_PATTERN = /^\+?[0-9\s\-().]{7,20}$/;

/**
 * The API needs a first and a last name; the form has one field. The first word goes to firstName,
 * the rest to lastName, and a single word gets "-" (the API rejects an empty lastName).
 */
export function splitName(name: string): {firstName: string; lastName: string} {
  const [firstName, ...rest] = name.trim().split(/\s+/);
  return {firstName, lastName: rest.length ? rest.join(' ') : '-'};
}

/**
 * Short contact form: name, phone, work e-mail, message.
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
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    message: ['', [Validators.required, Validators.maxLength(5000)]]
  });

  save(): void {
    if (this.status() === 'sending') return;
    this.submitted.set(true);
    this.contactForm.markAllAsTouched();
    if (this.contactForm.invalid) return;

    const {name, phone, email, message} = this.contactForm.getRawValue();
    const request: CustomerRequest = {
      customer: {
        ...splitName(name),
        email: email.trim(),
        // only digits and the leading + go to the API
        phone: phone.replace(/[^\d+]/g, ''),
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
