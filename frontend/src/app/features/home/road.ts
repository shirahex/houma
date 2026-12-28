import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Place, Question } from '../../core/models';
import { DistancePipe, WalkingTimePipe } from '../../shared/format';
import { answersText } from '../../shared/question-item';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { Taxi } from './taxi';

/** The road in front of the houses: the taxi, where the person is, and the chosen question. */
@Component({
  selector: 'app-road',
  imports: [DistancePipe, RouterLink, StreetPlate, Taxi, WalkingTimePipe],
  templateUrl: './road.html',
  styleUrl: './road.scss',
})
export class Road {
  readonly place = input.required<Place>();
  readonly placeIsChosen = input.required<boolean>();
  readonly question = input.required<Question | undefined>();
  /** Shown while there is no question: loading, empty or error. */
  readonly message = input.required<string>();

  protected readonly texts = TEXTS;
  protected readonly answersText = answersText;
}
