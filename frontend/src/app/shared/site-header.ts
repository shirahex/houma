import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ApiClient } from '../core/api-client';
import { ApiError } from '../core/api-error';
import { APP_NAME, APP_NAME_IN_ARABIC } from '../core/app-name';
import { Notices } from '../core/notices';
import { Session } from '../core/session';
import { errorText } from './error-text';
import { TEXTS } from './texts';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly api = inject(ApiClient);
  private readonly notices = inject(Notices);
  private readonly router = inject(Router);
  private readonly session = inject(Session);

  protected readonly appName = APP_NAME;
  protected readonly appNameInArabic = APP_NAME_IN_ARABIC;
  protected readonly texts = TEXTS.nav;
  protected readonly user = this.session.user;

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
