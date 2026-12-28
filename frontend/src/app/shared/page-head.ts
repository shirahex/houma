import { booleanAttribute, Component, input } from '@angular/core';
import { House } from './house/house';
import { HouseKind } from './house/house-drawings';

/** The top of a page: a piece of blue sky above the white roofs. The page below is the white city. */
@Component({
  selector: 'app-page-head',
  imports: [House],
  templateUrl: './page-head.html',
  styleUrl: './page-head.scss',
  host: { class: 'on-blue', '[class.wide]': 'wide()' },
})
export class PageHead {
  /** The house drawn on a large screen. Its windows are lit, except when there is nobody. */
  readonly house = input<HouseKind>();
  readonly nobody = input(false, { transform: booleanAttribute });
  readonly wide = input(false, { transform: booleanAttribute });
}
