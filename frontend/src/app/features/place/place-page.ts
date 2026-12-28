import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentPlace } from '../../core/current-place';
import { Coordinates, Place } from '../../core/models';
import { ReturnUrl } from '../../core/return-url';
import { cornersAround } from '../../shared/map/geometry';
import { MapView } from '../../shared/map/map-view';
import { PageHead } from '../../shared/page-head';
import { PlaceChooser } from '../../shared/place-chooser';
import { TEXTS } from '../../shared/texts';

/** Changes the current place, then goes back to the page the person came from. */
@Component({
  selector: 'app-place-page',
  imports: [MapView, PageHead, PlaceChooser],
  template: `
    <app-page-head house="corner">
      <h1>{{ texts.titles.place }}</h1>
    </app-page-head>
    <div class="page">
      <app-place-chooser (placeChosen)="choose($event)" />

      <h2 class="mt-4">{{ texts.place.onMap }}</h2>
      <app-map
        class="in-page"
        mode="pick"
        [label]="texts.map.place"
        [person]="point()"
        [frame]="frame"
        (pointPicked)="point.set($event)"
      />
      <button
        type="button"
        class="btn btn-primary mt-3"
        [disabled]="point() === place"
        (click)="choose({ name: texts.place.pickedPoint, lat: point().lat, lng: point().lng })"
      >
        {{ texts.place.usePoint }}
      </button>
    </div>
  `,
})
export class PlacePage {
  private readonly currentPlace = inject(CurrentPlace);
  private readonly returnUrl = inject(ReturnUrl);
  private readonly router = inject(Router);

  protected readonly texts = TEXTS;
  protected readonly place: Coordinates = this.currentPlace.place();
  protected readonly frame = cornersAround(this.place, 3);
  protected readonly point = signal(this.place);

  protected choose(place: Place): void {
    this.currentPlace.choose(place);
    void this.router.navigateByUrl(this.returnUrl.read());
  }
}
