import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEXTS } from '../../shared/texts';
import { HealthPage } from './health-page';

describe('HealthPage', () => {
  let fixture: ComponentFixture<HealthPage>;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(HealthPage);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  async function shownMessage(): Promise<string | undefined> {
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    return page.querySelector('[role="status"]')?.textContent?.trim();
  }

  it('says that the API answers', async () => {
    server.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });

    expect(await shownMessage()).toBe(TEXTS.health.available);
  });

  it('says that the API does not answer', async () => {
    server
      .expectOne('/api/v1/health')
      .flush(null, { status: 503, statusText: 'Service Unavailable' });

    expect(await shownMessage()).toBe(TEXTS.health.unavailable);
  });
});
