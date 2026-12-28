import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentPlace } from '../../core/current-place';
import { Place } from '../../core/models';
import { PlaceChooser } from '../../shared/place-chooser';
import { TEXTS } from '../../shared/texts';
import { ReturnUrl } from '../../core/return-url';

/** Changes the current place, then goes back to the page the person came from. */
@Component({
  selector: 'app-place-page',
  imports: [PlaceChooser],
  template: `
    <div class="page">
      <h1>{{ title }}</h1>
      <app-place-chooser (placeChosen)="choose($event)" />
    </div>
  `,
})
export class PlacePage {
  private readonly currentPlace = inject(CurrentPlace);
  private readonly returnUrl = inject(ReturnUrl);
  private readonly router = inject(Router);

  protected readonly title = TEXTS.titles.place;

  protected choose(place: Place): void {
    this.currentPlace.choose(place);
    void this.router.navigateByUrl(this.returnUrl.read());
  }
}
