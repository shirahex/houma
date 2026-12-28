import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { ApiClient } from '../core/api-client';
import { ApiError } from '../core/api-error';
import { Question } from '../core/models';
import { Notices } from '../core/notices';
import { Session } from '../core/session';
import { SignInRedirect } from '../core/sign-in-redirect';
import { errorText } from './error-text';
import { TEXTS } from './texts';

/** The heart changes at once. It goes back if the server refuses. */
@Component({
  selector: 'app-like-button',
  template: `
    <button
      type="button"
      [attr.aria-pressed]="liked()"
      [attr.aria-label]="label()"
      (click)="toggle()"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 20.5S3.5 15.4 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6.1-8.5 11.2-8.5 11.2z"
        />
      </svg>
      <span>{{ count() }}</span>
    </button>
  `,
  styleUrl: './like-button.scss',
})
export class LikeButton {
  private readonly api = inject(ApiClient);
  private readonly notices = inject(Notices);
  private readonly session = inject(Session);
  private readonly signInRedirect = inject(SignInRedirect);

  readonly question = input.required<Question>();
  /** Sent when the server has accepted the change. */
  readonly likedChange = output<boolean>();

  protected readonly liked = linkedSignal(() => this.question().favorite);
  protected readonly count = linkedSignal(() => this.question().favorites_count);
  protected readonly label = computed(() => {
    const action = this.liked() ? TEXTS.favorites.remove : TEXTS.favorites.add;
    return `${action} (${this.count()})`;
  });

  private waiting = false;

  protected toggle(): void {
    if (!this.session.user()) {
      this.signInRedirect.go();
      return;
    }
    if (this.waiting) {
      return;
    }

    const { id } = this.question();
    const liked = !this.liked();
    this.waiting = true;
    this.display(liked);

    (liked ? this.api.like(id) : this.api.unlike(id)).subscribe({
      next: () => {
        this.waiting = false;
        this.likedChange.emit(liked);
      },
      error: (error: ApiError) => {
        this.waiting = false;
        this.display(!liked);
        this.notices.show(errorText(error));
      },
    });
  }

  private display(liked: boolean): void {
    this.liked.set(liked);
    this.count.update((count) => count + (liked ? 1 : -1));
  }
}
