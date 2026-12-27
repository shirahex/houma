import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { ApiClient } from '../../core/api-client';
import { APP_NAME } from '../../core/app-name';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-health-page',
  template: `
    <main>
      <h1>{{ appName }}</h1>
      <p role="status">{{ message() }}</p>
    </main>
  `,
})
export class HealthPage {
  protected readonly appName = APP_NAME;

  protected readonly message = toSignal(
    inject(ApiClient)
      .getHealth()
      .pipe(
        map(() => TEXTS.health.available),
        catchError(() => of(TEXTS.health.unavailable)),
      ),
    { initialValue: TEXTS.health.checking },
  );
}
