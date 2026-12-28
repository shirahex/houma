import { Component, inject, output, signal } from '@angular/core';
import { BrowserPosition, PositionProblem } from '../core/browser-position';
import { DISTRICTS } from '../core/districts';
import { Place } from '../core/models';
import { StreetPlate } from './street-plate';
import { TEXTS } from './texts';

/** Two ways to give a place: the position of the browser, or a district. */
@Component({
  selector: 'app-place-chooser',
  imports: [StreetPlate],
  templateUrl: './place-chooser.html',
  styleUrl: './place-chooser.scss',
})
export class PlaceChooser {
  private readonly browserPosition = inject(BrowserPosition);

  readonly placeChosen = output<Place>();

  protected readonly texts = TEXTS.place;
  protected readonly locating = signal(false);
  protected readonly problem = signal<PositionProblem | null>(null);
  protected readonly cities = [...new Set(DISTRICTS.map(({ city }) => city))].map((name) => ({
    name,
    districts: DISTRICTS.filter(({ city }) => city === name),
  }));

  protected locate(): void {
    this.locating.set(true);
    this.problem.set(null);

    this.browserPosition.locate().subscribe({
      next: (position) => {
        this.locating.set(false);
        this.placeChosen.emit({ name: TEXTS.place.myPosition, ...position });
      },
      error: (problem: PositionProblem) => {
        this.locating.set(false);
        this.problem.set(problem);
      },
    });
  }
}
