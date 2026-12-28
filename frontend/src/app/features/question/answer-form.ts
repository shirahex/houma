import { Component, ElementRef, inject, input, OnInit, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { Drafts } from '../../core/drafts';
import { Answer, Question } from '../../core/models';
import { Notices } from '../../core/notices';
import { Session } from '../../core/session';
import { SignInRedirect } from '../../core/sign-in-redirect';
import { errorText } from '../../shared/error-text';
import { FieldError } from '../../shared/field-error';
import { isReady, showServerErrors } from '../../shared/forms';
import { TEXTS } from '../../shared/texts';

/** The answer form, or the reason why the person cannot answer. The server checks the rule too. */
@Component({
  selector: 'app-answer-form',
  imports: [FieldError, ReactiveFormsModule, RouterLink],
  templateUrl: './answer-form.html',
})
export class AnswerForm implements OnInit {
  private readonly api = inject(ApiClient);
  private readonly drafts = inject(Drafts);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notices = inject(Notices);
  private readonly place = inject(CurrentPlace).place;
  private readonly session = inject(Session);
  private readonly signInRedirect = inject(SignInRedirect);

  readonly question = input.required<Question>();
  readonly answered = output<Answer>();

  protected readonly texts = TEXTS;
  protected readonly user = this.session.user;
  protected readonly currentUrl = inject(Router).url;
  protected readonly sending = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    content: ['', [Validators.required, Validators.maxLength(2_000)]],
  });

  ngOnInit(): void {
    this.form.setValue({ content: this.drafts.read<string>(this.draftName) ?? '' });
  }

  protected submit(): void {
    if (this.sending() || !isReady(this.form, this.element.nativeElement)) {
      return;
    }
    const { content } = this.form.getRawValue();
    if (!this.user()) {
      this.drafts.save(this.draftName, content);
      this.signInRedirect.go();
      return;
    }

    this.sending.set(true);
    this.error.set('');
    this.api.createAnswer(this.question().id, content, this.place()).subscribe({
      next: (answer) => {
        this.sending.set(false);
        this.drafts.remove(this.draftName);
        this.form.reset();
        this.notices.show(TEXTS.question.published);
        this.answered.emit(answer);
      },
      error: (error: ApiError) => {
        this.sending.set(false);
        this.error.set(errorText(error));
        showServerErrors(this.form, error);
      },
    });
  }

  private get draftName(): string {
    return `answer-${this.question().id}`;
  }
}
