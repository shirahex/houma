import { booleanAttribute, Component, computed, input } from '@angular/core';
import { HouseDrawing, HouseKind, HOUSES } from './house-drawings';

/** A white house of Casablanca. Its windows are lit when somebody asks a question there. */
@Component({
  selector: 'app-house',
  templateUrl: './house.html',
  styleUrl: './house.scss',
  host: { '[class.lit]': 'lit()' },
})
export class House {
  readonly kind = input.required<HouseKind>();
  readonly lit = input(false, { transform: booleanAttribute });

  protected readonly drawing = computed<HouseDrawing>(() => HOUSES[this.kind()]);
}
