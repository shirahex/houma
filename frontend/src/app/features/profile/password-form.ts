import { Component, ElementRef, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { Notices } from '../../core/notices';
import { errorText } from '../../shared/error-text';
import { FieldError } from '../../shared/field-error';
import { isReady, showServerErrors } from '../../shared/forms';
import { ShowPassword } from '../../shared/show-password';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-password-form',
  imports: [FieldError, ReactiveFormsModule, ShowPassword],
  templateUrl: './password-form.html',
})
export class PasswordForm {
  private readonly api = inject(ApiClient);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notices = inject(Notices);

  /** Tells the password manager of the browser which account changes. */
  readonly email = input.required<string>();

  protected readonly texts = TEXTS;
  protected readonly sending = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    current_password: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected submit(): void {
    if (this.sending() || !isReady(this.form, this.element.nativeElement)) {
      return;
    }

    this.sending.set(true);
    this.api.changePassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.sending.set(false);
        this.form.reset();
        this.notices.show(TEXTS.profile.passwordSaved);
      },
      error: (error: ApiError) => {
        this.sending.set(false);
        this.notices.show(errorText(error));
        showServerErrors(this.form, error);
      },
    });
  }
}
