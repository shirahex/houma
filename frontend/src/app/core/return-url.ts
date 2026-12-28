import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

/** The questions around the person: where the app goes when there is no page to go back to. */
export const QUESTIONS_URL = '/autour';

/** The page to go back to, given by ?retour=/questions/42 in the address. */
@Injectable({ providedIn: 'root' })
export class ReturnUrl {
  private readonly router = inject(Router);

  read(): string {
    const url: unknown = this.router.parseUrl(this.router.url).queryParams['retour'];
    // Only a page of this app: never another site.
    return typeof url === 'string' && /^\/(?!\/)/.test(url) ? url : QUESTIONS_URL;
  }
}
