import { Component, computed, input } from '@angular/core';
import { Question } from '../../core/models';
import { DistancePipe, WalkingTimePipe } from '../../shared/format';
import { QuestionItem } from '../../shared/question-item';

/** The same distances as "Ma rue" and "Mon quartier". */
const MARKS_KM = [1, 3];

interface Row {
  question: Question;
  number: number;
  distance: number;
  /** The marks of the ruler crossed between the previous question and this one. */
  marks: number[];
}

/** The questions along a ruler that starts at the user. The number of a question is its rank. */
@Component({
  selector: 'app-distance-ruler',
  imports: [DistancePipe, QuestionItem, WalkingTimePipe],
  templateUrl: './distance-ruler.html',
  styleUrl: './distance-ruler.scss',
})
export class DistanceRuler {
  readonly questions = input.required<readonly Question[]>();

  protected readonly rows = computed<Row[]>(() => {
    let previous = 0;

    return this.questions().map((question, index) => {
      const distance = question.distance_m ?? 0;
      const marks = MARKS_KM.filter((km) => previous <= km * 1_000 && distance > km * 1_000);
      previous = distance;
      return { question, number: index + 1, distance, marks };
    });
  });
}
