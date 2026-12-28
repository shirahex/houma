import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { APP_NAME, APP_NAME_IN_ARABIC } from '../core/app-name';
import { Session } from '../core/session';
import { QuickSwitches } from './quick-switches';
import { TEXTS } from './texts';

@Component({
  selector: 'app-site-header',
  imports: [QuickSwitches, RouterLink, RouterLinkActive],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  protected readonly appName = APP_NAME;
  protected readonly appNameInArabic = APP_NAME_IN_ARABIC;
  protected readonly texts = TEXTS.nav;
  protected readonly user = inject(Session).user;
}
