import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { APP_NAME, APP_NAME_IN_ARABIC } from '../../core/app-name';
import { CurrentPlace } from '../../core/current-place';
import { Place } from '../../core/models';
import { PagedList } from '../../core/paged-list';
import { QUESTIONS_URL } from '../../core/return-url';
import { errorText } from '../../shared/error-text';
import { PlaceChooser } from '../../shared/place-chooser';
import { Reveal } from '../../shared/reveal';
import { TEXTS } from '../../shared/texts';
import { Neighbours } from './neighbours';
import { ReachRuler } from './reach-ruler';
import { Street } from './street';

/** The first page: a street of the city, with the real questions around the person. */
@Component({
  selector: 'app-home-page',
  imports: [Neighbours, PlaceChooser, ReachRuler, Reveal, RouterLink, Street],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  private readonly api = inject(ApiClient);
  private readonly currentPlace = inject(CurrentPlace);
  private readonly router = inject(Router);

  protected readonly texts = TEXTS;
  protected readonly appName = APP_NAME;
  protected readonly appNameInArabic = APP_NAME_IN_ARABIC;
  protected readonly place = this.currentPlace.place;
  protected readonly placeIsChosen = this.currentPlace.isChosen;

  protected readonly questions = new PagedList((page) =>
    this.api.getNearbyQuestions(this.place(), page),
  );
  protected readonly message = computed(() => {
    const error = this.questions.error();
    if (error) {
      return errorText(error);
    }
    return this.questions.loading() ? TEXTS.feed.loading : TEXTS.home.noQuestion;
  });
  /** The question with the most answers. When several have as many, the closest one. */
  protected readonly example = computed(() => {
    const questions = this.questions.items();
    const most = Math.max(...questions.map(({ answers_count }) => answers_count));
    return most > 0 ? questions.find(({ answers_count }) => answers_count === most) : undefined;
  });

  constructor() {
    this.questions.reload();
  }

  protected start(place: Place): void {
    this.currentPlace.choose(place);
    void this.router.navigateByUrl(QUESTIONS_URL);
  }
}
