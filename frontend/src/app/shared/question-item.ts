import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Question } from '../core/models';
import { TimeAgoPipe } from './format';
import { LikeButton } from './like-button';
import { StreetPlate } from './street-plate';
import { TEXTS } from './texts';

export function answersText({ answers_count }: Question): string {
  if (answers_count === 0) {
    return TEXTS.feed.noAnswer;
  }
  return answers_count === 1 ? TEXTS.feed.oneAnswer : TEXTS.feed.answers(answers_count);
}

/** A question in a list: title, first lines, plate, answers and like button. */
@Component({
  selector: 'app-question-item',
  imports: [LikeButton, RouterLink, StreetPlate, TimeAgoPipe],
  templateUrl: './question-item.html',
  styleUrl: './question-item.scss',
})
export class QuestionItem {
  readonly question = input.required<Question>();
  readonly likedChange = output<boolean>();

  protected readonly texts = TEXTS;
  protected readonly answers = computed(() => answersText(this.question()));
}
