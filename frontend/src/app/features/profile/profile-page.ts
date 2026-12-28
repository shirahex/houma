import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiClient } from '../../core/api-client';
import { ApiError } from '../../core/api-error';
import { CurrentPlace } from '../../core/current-place';
import { changeLanguage, Language, LANGUAGE } from '../../core/language';
import { Notices } from '../../core/notices';
import { Preferences, THEMES } from '../../core/preferences';
import { REACHES_KM } from '../../core/reaches';
import { Session } from '../../core/session';
import { errorText } from '../../shared/error-text';
import { House } from '../../shared/house/house';
import { PageHead } from '../../shared/page-head';
import { StreetPlate } from '../../shared/street-plate';
import { TEXTS } from '../../shared/texts';
import { NameForm } from './name-form';
import { PasswordForm } from './password-form';

/** The preferences of this browser, for everybody, and the account of the person who is signed in. */
@Component({
  selector: 'app-profile-page',
  imports: [House, NameForm, PageHead, PasswordForm, RouterLink, StreetPlate],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
})
export class ProfilePage {
  private readonly api = inject(ApiClient);
  private readonly notices = inject(Notices);
  private readonly router = inject(Router);
  private readonly session = inject(Session);

  protected readonly texts = TEXTS;
  protected readonly user = this.session.user;
  protected readonly place = inject(CurrentPlace).place;
  protected readonly preferences = inject(Preferences);

  protected readonly themes = THEMES;
  protected readonly reachesKm = REACHES_KM;
  protected readonly language = LANGUAGE;
  protected readonly languages: { code: Language; name: string }[] = [
    { code: 'fr', name: 'Français' },
    { code: 'en', name: 'English' },
  ];
  protected readonly changeLanguage = changeLanguage;

  protected signOut(): void {
    this.api.signOut().subscribe({
      next: () => {
        this.session.end();
        void this.router.navigateByUrl('/');
      },
      error: (error: ApiError) => this.notices.show(errorText(error)),
    });
  }
}
