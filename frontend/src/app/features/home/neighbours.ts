import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { Answer, Question } from '../../core/models';
import { DistancePipe } from '../../shared/format';
import { House } from '../../shared/house/house';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';

const MAX_ANSWERS = 3;

interface Neighbour {
  answer: Answer;
  /** The distance from the previous person, which becomes a length on the ruler. */
  gap: number;
}

/** A real question at night, with its first answers along a ruler: each neighbour at their distance. */
@Component({
  selector: 'app-neighbours',
  imports: [DistancePipe, House, RouterLink, StreetPlate],
  templateUrl: './neighbours.html',
  styleUrl: './neighbours.scss',
})
export class Neighbours {
  private readonly api = inject(ApiClient);

  readonly question = input.required<Question>();

  protected readonly texts = TEXTS;
  protected readonly author = computed(
    () => this.question().author.display_name ?? TEXTS.common.unnamed,
  );

  private readonly answers = signal<readonly Answer[]>([]);
  protected readonly neighbours = computed<Neighbour[]>(() => {
    let previous = 0;
    return [...this.answers()]
      .sort((one, other) => one.distance_m - other.distance_m)
      .map((answer) => {
        const gap = answer.distance_m - previous;
        previous = answer.distance_m;
        return { answer, gap };
      });
  });

  constructor() {
    effect((onCleanup) => {
      const request = this.api.getAnswers(this.question().id, 1).subscribe({
        next: ({ items }) => this.answers.set(items.slice(0, MAX_ANSWERS)),
        // An example on the way to the real page: without the answers, this part stays hidden.
        error: () => this.answers.set([]),
      });
      onCleanup(() => request.unsubscribe());
    });
  }
}
