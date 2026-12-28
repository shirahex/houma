import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Place, Question } from '../../core/models';
import { DistancePipe, WalkingTimePipe } from '../../shared/format';
import { answersText } from '../../shared/question-item';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { House } from '../../shared/house/house';
import { HOUSE_KINDS, HOUSES } from '../../shared/house/houses';
import { Taxi } from './taxi';

/** The nearest questions as a street: one house for each, the closest first. */
@Component({
  selector: 'app-street',
  imports: [DistancePipe, House, RouterLink, StreetPlate, Taxi, WalkingTimePipe],
  templateUrl: './street.html',
  styleUrl: './street.scss',
})
export class Street {
  readonly place = input.required<Place>();
  readonly placeIsChosen = input.required<boolean>();
  readonly questions = input.required<readonly Question[]>();
  /** Shown on the road while there is no question: loading, empty or error. */
  readonly message = input.required<string>();

  protected readonly texts = TEXTS;
  protected readonly answersText = answersText;

  protected readonly houses = computed(() =>
    HOUSE_KINDS.map((kind, index) => ({
      kind,
      width: HOUSES[kind].width * HOUSES[kind].scale,
      question: this.questions().at(index),
    })),
  );
  /** The closest question at first, then the house the person touches. */
  protected readonly selected = linkedSignal(() => this.questions().at(0));
}
