import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { Answer, Question } from '../../core/models';
import { fromAbout } from '../../shared/answer-distance';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';

const WINDOWS = 3;

/** A real question, with its first answers written in the lit windows of a house. */
@Component({
  selector: 'app-neighbours',
  imports: [RouterLink, StreetPlate],
  templateUrl: './neighbours.html',
  styleUrl: './neighbours.scss',
})
export class Neighbours {
  private readonly api = inject(ApiClient);

  readonly question = input.required<Question>();

  protected readonly texts = TEXTS;
  protected readonly fromAbout = fromAbout;
  protected readonly answers = signal<readonly Answer[]>([]);
  protected readonly author = computed(
    () => this.question().author.display_name ?? TEXTS.common.unnamed,
  );

  constructor() {
    effect((onCleanup) => {
      const request = this.api.getAnswers(this.question().id, 1).subscribe({
        next: ({ items }) => this.answers.set(items.slice(0, WINDOWS)),
        // An example on the way to the real page: without the answers, this part stays hidden.
        error: () => this.answers.set([]),
      });
      onCleanup(() => request.unsubscribe());
    });
  }
}
