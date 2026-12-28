import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Notices } from '../core/notices';
import { Session } from '../core/session';
import { AMINE, buildQuestion, refuse } from '../testing/fixtures';
import { testProviders } from '../testing/providers';
import { LikeButton } from './like-button';
import { TEXTS } from './texts';

describe('LikeButton', () => {
  let fixture: ComponentFixture<LikeButton>;
  let server: HttpTestingController;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: testProviders });
    server = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LikeButton);
    fixture.componentRef.setInput('question', buildQuestion({ favorites_count: 4 }));
    await fixture.whenStable();
    button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  });

  afterEach(() => server.verify());

  async function click(): Promise<void> {
    button.click();
    await fixture.whenStable();
  }

  function shown(): [string | null, string | undefined] {
    return [button.getAttribute('aria-pressed'), button.textContent?.trim()];
  }

  it('changes before the server answers', async () => {
    TestBed.inject(Session).start(AMINE);

    await click();

    expect(shown()).toEqual(['true', '5']);
    expect(server.expectOne('/api/v1/questions/q1/favorite').request.method).toBe('PUT');
  });

  it('goes back and says why when the server refuses', async () => {
    TestBed.inject(Session).start(AMINE);

    await click();
    refuse(server, '/questions/q1/favorite', 503, 'service_unavailable');
    await fixture.whenStable();

    expect(shown()).toEqual(['false', '4']);
    expect(TestBed.inject(Notices).current()?.text).toBe(TEXTS.errors['service_unavailable']);
  });

  it('sends one request for a double click', async () => {
    TestBed.inject(Session).start(AMINE);

    await click();
    await click();

    server.expectOne('/api/v1/questions/q1/favorite');
    expect(shown()).toEqual(['true', '5']);
  });

  it('sends a visitor to the sign-in page', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await click();

    expect(String(navigate.mock.calls[0][0])).toBe('/connexion?retour=%2F');
    expect(shown()).toEqual(['false', '4']);
  });
});
