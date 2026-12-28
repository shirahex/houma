import { Component, inject } from '@angular/core';
import { changeLanguage, LANGUAGE } from '../core/language';
import { Preferences } from '../core/preferences';
import { TEXTS } from './texts';

/** Changes the language, or goes from day to night, from any page. */
@Component({
  selector: 'app-quick-switches',
  template: `
    <button type="button" [attr.aria-label]="texts.switchLanguageLabel" (click)="switchLanguage()">
      {{ texts.switchLanguage }}
    </button>
    <button
      type="button"
      [attr.aria-label]="isDark() ? texts.toLight : texts.toDark"
      (click)="switchTheme()"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        @if (isDark()) {
          <circle cx="12" cy="12" r="4.5" />
          <path
            d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"
          />
        } @else {
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        }
      </svg>
    </button>
  `,
  styles: `
    :host {
      display: flex;
    }
    button {
      display: grid;
      min-width: 44px;
      min-height: 44px;
      place-items: center;
      border: 0;
      background: none;
      color: inherit;
      font-weight: 600;
    }
    button:hover {
      text-decoration: underline;
      text-underline-offset: 6px;
    }
    svg {
      fill: none;
      stroke: currentcolor;
      stroke-linecap: round;
      stroke-width: 1.8;
    }
  `,
})
export class QuickSwitches {
  private readonly preferences = inject(Preferences);

  protected readonly texts = TEXTS.nav;
  protected readonly isDark = this.preferences.isDark;

  protected switchLanguage(): void {
    changeLanguage(LANGUAGE === 'en' ? 'fr' : 'en');
  }

  protected switchTheme(): void {
    this.preferences.useTheme(this.isDark() ? 'light' : 'dark');
  }
}
