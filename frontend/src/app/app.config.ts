import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withNavigationErrorHandler,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { catchError, of, tap, timeout } from 'rxjs';
import { routes } from './app.routes';
import { ApiClient } from './core/api-client';
import { apiErrorInterceptor } from './core/api-error';
import { Notices } from './core/notices';
import { PageTitle } from './core/page-title';
import { Session } from './core/session';
import { TEXTS } from './shared/texts';

/** Asks the API who is signed in. A visitor, or an API that does not answer, must not block the app. */
function restoreSession() {
  const session = inject(Session);

  return inject(ApiClient)
    .getMe()
    .pipe(
      timeout(5_000),
      tap((account) => session.start(account)),
      catchError(() => of(null)),
    );
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([apiErrorInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      // The other pages are downloaded after the first one, so they still open if the connection drops.
      withPreloading(PreloadAllModules),
      // The browser fades from one page to the next. An old browser changes at once.
      withViewTransitions({ skipInitialTransition: true }),
      withNavigationErrorHandler(() => inject(Notices).show(TEXTS.errors['offline'])),
    ),
    provideAppInitializer(restoreSession),
    { provide: TitleStrategy, useClass: PageTitle },
  ],
};
