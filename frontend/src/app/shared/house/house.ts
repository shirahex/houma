import { booleanAttribute, Component, computed, input } from '@angular/core';
import { HouseKind, HousePicture, HOUSES } from './houses';

/** A house of Casablanca. The light of its windows is a second picture, placed above the first. */
@Component({
  selector: 'app-house',
  template: `
    <img
      [src]="'houses/' + kind() + '.webp'"
      [width]="picture().width"
      [height]="picture().height"
      alt=""
    />
    <img class="light" [class.on]="lit()" [src]="'houses/' + kind() + '-lit.webp'" alt="" />
    @if (asks()) {
      <span
        class="house-number"
        aria-hidden="true"
        [style.left]="picture().sign.left"
        [style.top]="picture().sign.top"
        >?</span
      >
    }
  `,
  styleUrl: './house.scss',
})
export class House {
  readonly kind = input.required<HouseKind>();
  /** Somebody is there. */
  readonly lit = input(false, { transform: booleanAttribute });
  /** Somebody asks a question. */
  readonly asks = input(false, { transform: booleanAttribute });

  protected readonly picture = computed<HousePicture>(() => HOUSES[this.kind()]);
}
