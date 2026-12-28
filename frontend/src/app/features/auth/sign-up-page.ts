import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { QUESTIONS_URL, ReturnUrl } from '../../core/return-url';
import { Session } from '../../core/session';
import { errorText } from '../../shared/error-text';
import { FieldError } from '../../shared/field-error';
import { isReady, showServerErrors } from '../../shared/forms';
import { PageHead } from '../../shared/page-head';
import { ShowPassword } from '../../shared/show-password';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-sign-up-page',
  imports: [FieldError, PageHead, ReactiveFormsModule, RouterLink, ShowPassword],
  templateUrl: './sign-up-page.html',
})
export class SignUpPage {
  private readonly api = inject(ApiClient);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  private readonly session = inject(Session);

  protected readonly texts = TEXTS;
  protected readonly questionsUrl = QUESTIONS_URL;
  protected readonly returnUrl = inject(ReturnUrl).read();
  protected readonly sending = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    display_name: ['', Validators.maxLength(40)],
  });

  protected submit(): void {
    if (this.sending() || !isReady(this.form, this.element.nativeElement)) {
      return;
    }

    this.sending.set(true);
    this.error.set('');
    this.api.signUp(this.form.getRawValue()).subscribe({
      next: (account) => {
        this.session.start(account);
        void this.router.navigateByUrl(this.returnUrl);
      },
      error: (error: ApiError) => {
        this.sending.set(false);
        this.error.set(errorText(error));
        showServerErrors(this.form, error);
      },
    });
  }
}
