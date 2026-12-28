import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AMINE, refuse } from '../testing/fixtures';
import { testProviders } from '../testing/providers';
import { ApiClient } from './api-client';
import { ApiError } from './api-error';
import { Session } from './session';

describe('apiErrorInterceptor', () => {
  let server: HttpTestingController;
  let error: ApiError | undefined;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    server = TestBed.inject(HttpTestingController);
    error = undefined;
  });

  function like(): void {
    TestBed.inject(ApiClient)
      .like('q1')
      .subscribe({ error: (e: ApiError) => (error = e) });
  }

  it('keeps the code and the codes of each field', () => {
    like();
    refuse(server, '/questions/q1/favorite', 422, 'validation_failed', {
      title: [{ code: 'blank' }],
    });

    expect(error).toEqual(new ApiError('validation_failed', { title: ['blank'] }));
  });

  it('recognises a lost connection', () => {
    like();
    server.expectOne('/api/v1/questions/q1/favorite').error(new ProgressEvent('error'));

    expect(error?.code).toBe('offline');
  });

  it('understands an answer that does not come from the API', () => {
    like();
    server
      .expectOne('/api/v1/questions/q1/favorite')
      .flush('<html>', { status: 502, statusText: 'Bad Gateway' });

    expect(error?.code).toBe('unexpected');
  });

  it('forgets the user when the session has ended', () => {
    const session = TestBed.inject(Session);
    session.start(AMINE);
    like();
    refuse(server, '/questions/q1/favorite', 401, 'sign_in_required');

    expect(session.user()).toBeNull();
  });
});
