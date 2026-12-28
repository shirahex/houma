import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Preferences } from './core/preferences';
import { NoticeBar } from './shared/notice-bar';
import { SiteFooter } from './shared/site-footer';
import { SiteHeader } from './shared/site-header';
import { TEXTS } from './shared/texts';

@Component({
  selector: 'app-root',
  imports: [NoticeBar, RouterOutlet, SiteFooter, SiteHeader],
  template: `
    <button
      type="button"
      class="btn btn-dark visually-hidden-focusable position-absolute top-0 start-0 z-3 m-2"
      (click)="content.focus()"
    >
      {{ texts.skip }}
    </button>
    <app-site-header />
    <main #content tabindex="-1"><router-outlet /></main>
    <app-site-footer />
    <app-notice-bar />
  `,
})
export class App {
  protected readonly texts = TEXTS.nav;

  constructor() {
    // Applies the colours, and follows the device when it goes from day to night.
    inject(Preferences);
  }
}
