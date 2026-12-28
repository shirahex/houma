import { Component, computed, input } from '@angular/core';
import { Answer } from '../../core/models';
import { fromAbout } from '../../shared/answer-distance';
import { TimeAgoPipe } from '../../shared/format';
import { LitWindow } from '../../shared/lit-window';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-answer-item',
  imports: [LitWindow, TimeAgoPipe],
  template: `
    <div class="d-flex gap-3 border-bottom py-3">
      <app-lit-window [name]="answer().author.display_name" />
      <div class="flex-grow-1">
        <p class="content mb-1" dir="auto">{{ answer().content }}</p>
        <p class="text-secondary mb-0">
          <bdi>{{ answer().author.display_name ?? unnamed }}</bdi>, {{ distance() }},
          {{ answer().created_at | timeAgo }}
        </p>
      </div>
    </div>
  `,
  styles: '.content { overflow-wrap: anywhere; white-space: pre-line; }',
})
export class AnswerItem {
  readonly answer = input.required<Answer>();

  protected readonly unnamed = TEXTS.common.unnamed;
  protected readonly distance = computed(() => fromAbout(this.answer().distance_m));
}
