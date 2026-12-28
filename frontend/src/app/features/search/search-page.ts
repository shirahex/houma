import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { SearchResults } from '../../core/models';
import { errorText } from '../../shared/error-text';
import { DistancePipe, WalkingTimePipe } from '../../shared/format';
import { PageHead } from '../../shared/page-head';
import { QuestionItem } from '../../shared/question-item';
import { REPOSITORY } from '../../shared/repository';
import { SearchBox } from '../../shared/search-box';
import { StateMessage } from '../../shared/state-message';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';

/** The nearby questions that answer a few words, whatever the languages. */
@Component({
  selector: 'app-search-page',
  imports: [
    DistancePipe,
    PageHead,
    QuestionItem,
    RouterLink,
    SearchBox,
    StateMessage,
    StreetPlate,
    WalkingTimePipe,
  ],
  templateUrl: './search-page.html',
  styleUrl: './search-page.scss',
})
export class SearchPage {
  private readonly api = inject(ApiClient);
  private readonly router = inject(Router);

  /** Comes from the address, so a search can be shared: /recherche?texte=pharmacie */
  readonly texte = input<string>();

  protected readonly texts = TEXTS;
  protected readonly errorText = errorText;
  protected readonly howTo = `${REPOSITORY}#the-optional-ai-service`;
  /** The same need in four languages, to show that the words do not matter. */
  protected readonly examples = ['pharmacie de nuit', 'صيدلية', 'بلومبي', 'quiet place to study'];
  protected readonly place = inject(CurrentPlace).place;

  protected readonly text = computed(() => this.texte()?.trim() ?? '');
  protected readonly results = signal<SearchResults | null>(null);
  protected readonly error = signal<ApiError | null>(null);
  /** Changes when the person tries again after an error. */
  private readonly attempt = signal(0);

  constructor() {
    effect((onCleanup) => {
      this.attempt();
      this.results.set(null);
      this.error.set(null);
      if (!this.text()) {
        return;
      }
      const request = this.api.search(this.text(), this.place()).subscribe({
        next: (results) => this.results.set(results),
        error: (error: ApiError) => this.error.set(error),
      });
      // A new search replaces the previous one, even if its answer is late.
      onCleanup(() => request.unsubscribe());
    });
  }

  /** The address of this search, to come back after changing the place. */
  protected here(): string {
    return this.router.url;
  }

  protected retry(): void {
    this.attempt.update((attempt) => attempt + 1);
  }

  protected ask(): void {
    void this.router.navigateByUrl('/questions/nouvelle');
  }
}
