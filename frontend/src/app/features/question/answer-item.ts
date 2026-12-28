import { Component, computed, input } from '@angular/core';
import { Answer } from '../../core/models';
import { formatDistance, TimeAgoPipe } from '../../shared/format';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-answer-item',
  imports: [TimeAgoPipe],
  template: `
    <div class="border-bottom py-3">
      <p class="content mb-1" dir="auto">{{ answer().content }}</p>
      <p class="text-secondary mb-0">
        <bdi>{{ answer().author.display_name ?? unnamed }}</bdi>, {{ distance() }},
        {{ answer().created_at | timeAgo }}
      </p>
    </div>
  `,
  styles: '.content { overflow-wrap: anywhere; white-space: pre-line; }',
})
export class AnswerItem {
  readonly answer = input.required<Answer>();

  protected readonly unnamed = TEXTS.common.unnamed;
  /** The server rounds to 100 m, so 0 means "less than 100 m". */
  protected readonly distance = computed(() => {
    const metres = this.answer().distance_m;
    return metres === 0
      ? TEXTS.question.fromVeryClose
      : TEXTS.question.from(formatDistance(metres));
  });
}
