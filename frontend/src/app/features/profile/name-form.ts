import { Component, ElementRef, inject, input, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { Account } from '../../core/models';
import { Notices } from '../../core/notices';
import { Session } from '../../core/session';
import { errorText } from '../../shared/error-text';
import { FieldError } from '../../shared/field-error';
import { isReady, showServerErrors } from '../../shared/forms';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-name-form',
  imports: [FieldError, ReactiveFormsModule],
  template: `
    <form novalidate [formGroup]="form" (ngSubmit)="submit()">
      <label class="form-label" for="display-name">{{ texts.auth.displayName }}</label>
      <input
        id="display-name"
        class="form-control"
        type="text"
        autocomplete="nickname"
        dir="auto"
        aria-describedby="display-name-hint display-name-error"
        formControlName="display_name"
      />
      <p id="display-name-hint" class="form-text mb-0">{{ texts.auth.displayNameHint }}</p>
      <app-field-error id="display-name-error" [control]="form.controls.display_name" />
      <button class="btn btn-primary mt-3" [disabled]="sending()">
        {{ texts.profile.saveName }}
      </button>
    </form>
  `,
})
export class NameForm implements OnInit {
  private readonly api = inject(ApiClient);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notices = inject(Notices);
  private readonly session = inject(Session);

  readonly account = input.required<Account>();

  protected readonly texts = TEXTS;
  protected readonly sending = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    display_name: ['', Validators.maxLength(40)],
  });

  ngOnInit(): void {
    this.form.setValue({ display_name: this.account().display_name ?? '' });
  }

  protected submit(): void {
    if (this.sending() || !isReady(this.form, this.element.nativeElement)) {
      return;
    }

    this.sending.set(true);
    this.api.changeName(this.form.getRawValue().display_name).subscribe({
      next: (account) => {
        this.sending.set(false);
        this.session.start(account);
        this.notices.show(TEXTS.profile.nameSaved);
      },
      error: (error: ApiError) => {
        this.sending.set(false);
        this.notices.show(errorText(error));
        showServerErrors(this.form, error);
      },
    });
  }
}
