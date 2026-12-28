import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { CurrentPlace } from '../../core/current-place';
import { CASABLANCA_CENTER } from '../../core/districts';
import { PagedList } from '../../core/paged-list';
import { errorText } from '../../shared/error-text';
import { StateMessage } from '../../shared/state-message';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { DistanceRuler } from './distance-ruler';

@Component({
  selector: 'app-feed-page',
  imports: [DistanceRuler, RouterLink, StateMessage, StreetPlate],
  templateUrl: './feed-page.html',
  styleUrl: './feed-page.scss',
})
export class FeedPage {
  private readonly api = inject(ApiClient);
  private readonly currentPlace = inject(CurrentPlace);

  protected readonly texts = TEXTS;
  protected readonly errorText = errorText;
  protected readonly place = this.currentPlace.place;
  protected readonly placeIsChosen = this.currentPlace.isChosen;

  protected readonly questions = new PagedList((page) =>
    this.api.getNearbyQuestions(this.place(), page),
  );
  protected readonly isEmpty = computed(
    () =>
      !this.questions.loading() && !this.questions.error() && this.questions.items().length === 0,
  );

  constructor() {
    this.questions.reload();
  }

  protected exploreCasablanca(): void {
    this.currentPlace.choose(CASABLANCA_CENTER);
    this.questions.reload();
  }
}
