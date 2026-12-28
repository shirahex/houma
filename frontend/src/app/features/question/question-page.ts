import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { Answer, Question } from '../../core/models';
import { PagedList } from '../../core/paged-list';
import { errorText } from '../../shared/error-text';
import { DistancePipe, TimeAgoPipe, WalkingTimePipe } from '../../shared/format';
import { LikeButton } from '../../shared/like-button';
import { StateMessage } from '../../shared/state-message';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { AnswerForm } from './answer-form';
import { AnswerItem } from './answer-item';

@Component({
  selector: 'app-question-page',
  imports: [
    AnswerForm,
    AnswerItem,
    DistancePipe,
    LikeButton,
    RouterLink,
    StateMessage,
    StreetPlate,
    TimeAgoPipe,
    WalkingTimePipe,
  ],
  templateUrl: './question-page.html',
  styleUrl: './question-page.scss',
})
export class QuestionPage implements OnInit {
  private readonly api = inject(ApiClient);
  private readonly place = inject(CurrentPlace).place;

  /** Comes from the address: /questions/:id */
  readonly id = input.required<string>();

  protected readonly texts = TEXTS;
  protected readonly errorText = errorText;
  protected readonly question = signal<Question | null>(null);
  protected readonly error = signal<ApiError | null>(null);
  protected readonly answers = new PagedList((page) => this.api.getAnswers(this.id(), page));
  protected readonly reach = computed(() => {
    const km = this.question()?.reach_km ?? 0;
    return TEXTS.question.reach(TEXTS.reaches[km], km);
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.api.getQuestion(this.id(), this.place()).subscribe({
      next: (question) => {
        this.question.set(question);
        this.answers.reload();
      },
      error: (error: ApiError) => this.error.set(error),
    });
  }

  protected addAnswer(answer: Answer): void {
    // The new answer is the last one. If some pages are not read yet, it will come with them.
    if (!this.answers.hasMore()) {
      this.answers.items.update((answers) => [...answers, answer]);
    }
  }
}
