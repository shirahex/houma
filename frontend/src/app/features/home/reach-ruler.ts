import { Component, computed, signal } from '@angular/core';
import { REACHES_KM } from '../../core/reaches';
import { formatDistance, formatWalkingTime } from '../../shared/format';
import { House } from '../../shared/house/house';
import { LitWindow } from '../../shared/lit-window';
import { TEXTS } from '../../shared/texts';

const MAX_KM = 11;
const UNITS_PER_KM = 100;

/** The painted border of each circle: its width, and how many motifs fill a quarter of it. */
const BORDERS: Record<number, { width: number; motifs: number }> = {
  1: { width: 18, motifs: 7 },
  3: { width: 30, motifs: 14 },
  10: { width: 46, motifs: 32 },
};

/** Explains who can answer: the person moves the red dot away from a question. */
@Component({
  selector: 'app-reach-ruler',
  imports: [House, LitWindow],
  templateUrl: './reach-ruler.html',
  styleUrl: './reach-ruler.scss',
})
export class ReachRuler {
  protected readonly texts = TEXTS;
  protected readonly maxKm = MAX_KM;
  protected readonly km = signal(2);

  protected readonly distance = computed(() => formatDistance(this.km() * 1_000));
  protected readonly walkingTime = computed(() => formatWalkingTime(this.km() * 1_000));
  protected readonly reaches = computed(() =>
    REACHES_KM.map((km) => ({ km, name: TEXTS.reaches[km], open: this.km() <= km })),
  );
  /** The circles, drawn like the plates of Fès. The largest is first, under the others. */
  protected readonly plates = computed(() =>
    this.reaches()
      .map(({ km, open }) => {
        const { width, motifs } = BORDERS[km];
        return {
          km,
          open,
          radius: km * UNITS_PER_KM,
          border: width,
          // More than a quarter of the circle, because the plates turn.
          angles: Array.from({ length: 2 * motifs }, (_, index) => (-90 * (index + 0.5)) / motifs),
        };
      })
      .reverse(),
  );

  protected move(event: Event): void {
    this.km.set((event.target as HTMLInputElement).valueAsNumber);
  }
}
