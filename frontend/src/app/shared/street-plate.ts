import { booleanAttribute, Component, computed, input } from '@angular/core';
import { DISTRICTS } from '../core/districts';
import { TEXTS } from './texts';

/** A blue enamel street plate. The Arabic name is shown when the place is in our list. */
@Component({
  selector: 'app-street-plate',
  template: `
    @if (arabicName(); as arabic) {
      <span class="arabic" lang="ar" dir="rtl">{{ arabic }}</span>
    }
    <span class="name" dir="auto">{{ name() }}</span>
  `,
  styleUrl: './street-plate.scss',
  host: { '[class.big]': 'big()' },
})
export class StreetPlate {
  readonly name = input.required<string>();
  readonly big = input(false, { transform: booleanAttribute });

  protected readonly arabicName = computed(() => {
    if (this.name() === TEXTS.place.myPosition) {
      return TEXTS.place.myPositionInArabic;
    }
    if (this.name() === TEXTS.place.pickedPoint) {
      return TEXTS.place.pickedPointInArabic;
    }
    return DISTRICTS.find(({ name }) => name === this.name())?.arabicName;
  });
}
