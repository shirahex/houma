import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_NAME_IN_ARABIC } from '../core/app-name';
import { INFO_PAGES } from './info-pages';
import { TEXTS } from './texts';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  template: `
    <footer class="on-blue">
      <div class="zellige" aria-hidden="true"></div>
      <div class="inside">
        <nav [attr.aria-label]="texts.label">
          <ul class="list-unstyled">
            @for (page of pages; track page.path) {
              <li>
                <a [routerLink]="'/' + page.path">{{ page.title }}</a>
              </li>
            }
          </ul>
          <p class="mb-0">{{ texts.note }}</p>
        </nav>
        <p class="name title-font" lang="ar" dir="rtl">{{ appNameInArabic }}</p>
      </div>
    </footer>
  `,
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  protected readonly appNameInArabic = APP_NAME_IN_ARABIC;
  protected readonly pages = INFO_PAGES;
  protected readonly texts = TEXTS.footer;
}
