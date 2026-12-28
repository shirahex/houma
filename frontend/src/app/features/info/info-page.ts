import { Component, input } from '@angular/core';
import { InfoPageContent } from '../../shared/info-pages';
import { PageHead } from '../../shared/page-head';

/** The pages of text: about, frequent questions, contact, privacy, terms and legal notice. */
@Component({
  selector: 'app-info-page',
  imports: [PageHead],
  templateUrl: './info-page.html',
  styleUrl: './info-page.scss',
})
export class InfoPage {
  /** Comes from the data of the route. */
  readonly page = input.required<InfoPageContent>();
}
