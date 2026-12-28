import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { Question } from '../../core/models';
import { Notices } from '../../core/notices';
import { PagedList } from '../../core/paged-list';
import { QUESTIONS_URL } from '../../core/return-url';
import { errorText } from '../../shared/error-text';
import { DistancePipe, WalkingTimePipe } from '../../shared/format';
import { MyLists } from '../../shared/my-lists';
import { PageHead } from '../../shared/page-head';
import { QuestionItem } from '../../shared/question-item';
import { StateMessage } from '../../shared/state-message';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-favorites-page',
  imports: [DistancePipe, MyLists, PageHead, QuestionItem, StateMessage, WalkingTimePipe],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPage {
  private readonly api = inject(ApiClient);
  private readonly notices = inject(Notices);
  private readonly place = inject(CurrentPlace).place;
  private readonly router = inject(Router);

  protected readonly texts = TEXTS;
  protected readonly errorText = errorText;
  protected readonly favorites = new PagedList((page) => this.api.getFavorites(this.place(), page));

  constructor() {
    this.favorites.reload();
  }

  protected exploreQuestions(): void {
    void this.router.navigateByUrl(QUESTIONS_URL);
  }

  /** The question leaves the list at once. The notice gives a few seconds to change one's mind. */
  protected remove(question: Question): void {
    const position = this.favorites.items().indexOf(question);
    this.favorites.items.update((questions) => questions.filter(({ id }) => id !== question.id));

    this.notices.show(TEXTS.favorites.removed, {
      label: TEXTS.favorites.undo,
      run: () => this.restore(question, position),
    });
  }

  private restore(question: Question, position: number): void {
    this.api.like(question.id).subscribe({
      next: () =>
        this.favorites.items.update((questions) => [
          ...questions.slice(0, position),
          question,
          ...questions.slice(position),
        ]),
      error: (error: ApiError) => this.notices.show(errorText(error)),
    });
  }
}
