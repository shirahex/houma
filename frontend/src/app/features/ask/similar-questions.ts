import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, of, switchMap } from 'rxjs';
import { ApiClient } from '../../core/api-client';
import { Coordinates } from '../../core/models';
import { DistancePipe } from '../../shared/format';
import { answersText } from '../../shared/question-item';
import { TEXTS } from '../../shared/texts';

/** A shorter text is not a question yet. */
const MIN_LENGTH = 8;

/** Questions already asked nearby with the same meaning. Shows nothing when there is none. */
@Component({
  selector: 'app-similar-questions',
  imports: [DistancePipe, RouterLink],
  template: `
    <div role="status">
      @if (questions().length > 0) {
        <div class="border p-3 mt-2">
          <p class="fw-semibold mb-1">{{ texts.title }}</p>
          <ul class="list-unstyled mb-0">
            @for (question of questions(); track question.id) {
              <li class="py-2">
                <a dir="auto" class="d-block" [routerLink]="['/questions', question.id]">{{
                  question.title
                }}</a>
                <span class="text-secondary"
                  >{{ question.distance_m ?? 0 | distance }}, {{ answers(question) }}</span
                >
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class SimilarQuestions {
  private readonly api = inject(ApiClient);

  readonly title = input.required<string>();
  readonly location = input.required<Coordinates>();

  protected readonly texts = TEXTS.similar;
  protected readonly answers = answersText;

  private readonly search = computed(() => ({
    title: this.title().trim(),
    location: this.location(),
  }));

  protected readonly questions = toSignal(
    toObservable(this.search).pipe(
      debounceTime(500),
      switchMap(({ title, location }) =>
        title.length < MIN_LENGTH
          ? of([])
          : // This help is optional: a problem here must not disturb the person who writes.
            this.api.getSimilarQuestions(title, location).pipe(catchError(() => of([]))),
      ),
    ),
    { initialValue: [] },
  );
}
