import { computed, Injectable, signal } from '@angular/core';
import { CASABLANCA_CENTER } from './districts';
import { Place } from './models';
import { readSaved, save } from './storage';

const KEY = 'current-place';

/**
 * The one place used by the whole app: to sort the questions and to check who can answer.
 * It is the position of the browser, or a place chosen by hand.
 */
@Injectable({ providedIn: 'root' })
export class CurrentPlace {
  private readonly chosen = signal(readSaved<Place>(localStorage, KEY));

  readonly place = computed<Place>(() => this.chosen() ?? CASABLANCA_CENTER);

  /** False on the first visit, when the app shows the centre of Casablanca as an example. */
  readonly isChosen = computed(() => this.chosen() !== null);

  choose({ name, lat, lng }: Place): void {
    this.chosen.set({ name, lat, lng });
    save(localStorage, KEY, this.chosen());
  }
}
