import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from '../app.routes';
import { apiErrorInterceptor } from '../core/api-error';
import { OPEN_MAP } from '../shared/map/open-map';
import { FakeMap } from './fake-map';

/** The real app, with a fake server and a fake map. */
export const testProviders = [
  provideHttpClient(withInterceptors([apiErrorInterceptor])),
  provideHttpClientTesting(),
  provideRouter(routes, withComponentInputBinding()),
  { provide: OPEN_MAP, useValue: FakeMap.open },
];
