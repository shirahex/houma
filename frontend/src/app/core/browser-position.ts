import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Coordinates } from './models';

export type PositionProblem = 'denied' | 'unavailable';

/** Asks the browser for the position of the person. Fails with a PositionProblem. */
@Injectable({ providedIn: 'root' })
export class BrowserPosition {
  locate(): Observable<Coordinates> {
    return new Observable((result) => {
      // Browsers hide geolocation on a page without HTTPS, except on localhost.
      if (!('geolocation' in navigator)) {
        result.error('unavailable' satisfies PositionProblem);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          result.next({ lat: coords.latitude, lng: coords.longitude });
          result.complete();
        },
        (error) => {
          const denied = error.code === error.PERMISSION_DENIED;
          result.error((denied ? 'denied' : 'unavailable') satisfies PositionProblem);
        },
        { timeout: 10_000, maximumAge: 60_000 },
      );
    });
  }
}
