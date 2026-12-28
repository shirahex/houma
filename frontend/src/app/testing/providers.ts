import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from '../app.routes';
import { apiErrorInterceptor } from '../core/api-error';

/** The real app, with a fake server. */
export const testProviders = [
  provideHttpClient(withInterceptors([apiErrorInterceptor])),
  provideHttpClientTesting(),
  provideRouter(routes, withComponentInputBinding()),
];
