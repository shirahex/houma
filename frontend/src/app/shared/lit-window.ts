import { booleanAttribute, Component, computed, input } from '@angular/core';
import { TEXTS } from './texts';

/** A window of the street. Lit, with an initial, it means that somebody is there to answer. */
@Component({
  selector: 'app-lit-window',
  template: `{{ initial() }}`,
  styleUrl: './lit-window.scss',
  host: { 'aria-hidden': 'true', '[class.dark]': 'dark()' },
})
export class LitWindow {
  readonly name = input<string | null>();
  readonly dark = input(false, { transform: booleanAttribute });

  protected readonly initial = computed(() =>
    // The spread keeps whole characters, for example an emoji at the start of a name.
    this.dark() ? '' : [...(this.name() ?? TEXTS.common.unnamed)][0].toLocaleUpperCase('fr'),
  );
}
