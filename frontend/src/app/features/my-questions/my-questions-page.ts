import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { CurrentPlace } from '../../core/current-place';
import { PagedList } from '../../core/paged-list';
import { errorText } from '../../shared/error-text';
import { MyLists } from '../../shared/my-lists';
import { PageHead } from '../../shared/page-head';
import { QuestionItem } from '../../shared/question-item';
import { StateMessage } from '../../shared/state-message';
import { TEXTS } from '../../shared/texts';

/** The questions the person asked, to come back later and read the answers. */
@Component({
  selector: 'app-my-questions-page',
  imports: [MyLists, PageHead, QuestionItem, StateMessage],
  templateUrl: './my-questions-page.html',
})
export class MyQuestionsPage {
  private readonly api = inject(ApiClient);
  private readonly place = inject(CurrentPlace).place;
  private readonly router = inject(Router);

  protected readonly texts = TEXTS;
  protected readonly errorText = errorText;
  protected readonly questions = new PagedList((page) =>
    this.api.getMyQuestions(this.place(), page),
  );

  constructor() {
    this.questions.reload();
  }

  protected ask(): void {
    void this.router.navigateByUrl('/questions/nouvelle');
  }
}
