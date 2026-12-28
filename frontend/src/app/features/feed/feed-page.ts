import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { CurrentPlace } from '../../core/current-place';
import { CASABLANCA_CENTER } from '../../core/districts';
import { PagedList } from '../../core/paged-list';
import { errorText } from '../../shared/error-text';
import { DistancePipe, WalkingTimePipe } from '../../shared/format';
import { cornersAround } from '../../shared/map/geometry';
import { MapCircle, MapPin } from '../../shared/map/map-types';
import { MapView } from '../../shared/map/map-view';
import { SearchBox } from '../../shared/search-box';
import { StateMessage } from '../../shared/state-message';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { DistanceRuler, MARKS_KM } from './distance-ruler';

/** The map shows these questions at first, so it stays close to the person. */
const QUESTIONS_IN_FRAME = 8;

@Component({
  selector: 'app-feed-page',
  imports: [
    DistancePipe,
    DistanceRuler,
    MapView,
    RouterLink,
    SearchBox,
    StateMessage,
    StreetPlate,
    WalkingTimePipe,
  ],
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

  /** On a phone, the list and the map take turns. On a large screen, both are visible. */
  protected readonly showsMap = signal(false);
  protected readonly highlighted = signal<string | null>(null);
  /** The question touched on the map of a phone, where the list is hidden. */
  protected readonly selected = signal<string | null>(null);
  protected readonly selectedQuestion = computed(() =>
    this.questions.items().find(({ id }) => id === this.selected()),
  );

  protected readonly pins = computed<MapPin[]>(() =>
    this.questions.items().map(({ id, title, location }, index) => ({
      id,
      sign: String(index + 1),
      label: TEXTS.map.pin(index + 1, title),
      location,
    })),
  );
  protected readonly rings = computed<MapCircle[]>(() =>
    MARKS_KM.map((radiusKm) => ({ kind: 'distance', center: this.place(), radiusKm })),
  );
  protected readonly frame = computed(() => {
    const nearest = this.questions.items().slice(0, QUESTIONS_IN_FRAME);
    return nearest.length === 0
      ? cornersAround(this.place(), 1)
      : [this.place(), ...nearest.map(({ location }) => location)];
  });

  private readonly ruler = viewChild.required(DistanceRuler);

  constructor() {
    this.questions.reload();
  }

  protected select(id: string): void {
    this.selected.set(id);
    this.ruler().goTo(id);
  }

  protected exploreCasablanca(): void {
    this.currentPlace.choose(CASABLANCA_CENTER);
    this.questions.reload();
  }
}
