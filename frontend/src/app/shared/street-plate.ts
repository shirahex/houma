import { booleanAttribute, Component, computed, input } from '@angular/core';
import { DISTRICTS } from '../core/districts';
import { TEXTS } from './texts';
import { unnamedPlace } from './unnamed-place';

/** A blue enamel street plate. The Arabic name is shown when the place is in our list. */
@Component({
  selector: 'app-street-plate',
  template: `
    @if (sign().arabicName; as arabic) {
      <span class="arabic" lang="ar" dir="rtl">{{ arabic }}</span>
    }
    <span class="name" dir="auto">{{ sign().name }}</span>
  `,
  styleUrl: './street-plate.scss',
  host: { '[class.big]': 'big()' },
})
export class StreetPlate {
  readonly name = input.required<string>();
  readonly big = input(false, { transform: booleanAttribute });

  protected readonly sign = computed<{ name: string; arabicName?: string }>(() => {
    const name = this.name();
    const unnamed = unnamedPlace(name);
    if (unnamed) {
      return { name: TEXTS.place[unnamed], arabicName: TEXTS.place[`${unnamed}InArabic`] };
    }
    return { name, arabicName: DISTRICTS.find((district) => district.name === name)?.arabicName };
  });
}
