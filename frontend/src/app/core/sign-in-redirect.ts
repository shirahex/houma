import { inject, Injectable } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Session } from './session';

/** Sends a visitor to the sign-in page, which brings them back to where they were. */
@Injectable({ providedIn: 'root' })
export class SignInRedirect {
  private readonly router = inject(Router);

  go(): void {
    void this.router.navigateByUrl(this.to(this.router.url));
  }

  to(returnUrl: string): UrlTree {
    return this.router.createUrlTree(['/connexion'], { queryParams: { retour: returnUrl } });
  }
}

export const signedInGuard: CanActivateFn = (_route, state) =>
  inject(Session).user() ? true : inject(SignInRedirect).to(state.url);
