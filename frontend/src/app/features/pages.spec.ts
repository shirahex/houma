import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Notices } from '../core/notices';
import { Session } from '../core/session';
import { INFO_PAGES } from '../shared/info-pages';
import { TEXTS } from '../shared/texts';
import { FakeMap } from '../testing/fake-map';
import { AMINE, buildQuestion, refuse } from '../testing/fixtures';
import { testProviders } from '../testing/providers';

/** The pages as a person uses them: open an address, read, write, click. */
describe('Pages', () => {
  let harness: RouterTestingHarness;
  let server: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: testProviders });
    server = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  const page = () => harness.routeNativeElement!;
  const text = () => page().textContent!.replace(/[ \n]+/g, ' ');

  function answer(path: string, body: object | null): void {
    server.expectOne((request) => request.url === `/api/v1${path}`).flush(body);
  }

  function write(selector: string, value: string): void {
    const field = page().querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  async function click(label: string): Promise<void> {
    const found = [...page().querySelectorAll<HTMLElement>('button, a')].find((element) =>
      element.textContent?.includes(label),
    );
    expect(found, `button "${label}"`).toBeDefined();
    found!.click();
    await harness.fixture.whenStable();
  }

  describe('Home', () => {
    async function open(questions = [buildQuestion()]): Promise<void> {
      await harness.navigateByUrl('/');
      answer('/questions', { questions, next_page: false });
      await harness.fixture.whenStable();
    }

    const houses = () => [...page().querySelectorAll<HTMLElement>('app-street li button')];
    const caption = () => page().querySelector('app-street .caption')!.textContent;

    it('puts the nearest questions in the houses, and shows the one the person chooses', async () => {
      await open([
        buildQuestion({ id: 'a', title: 'Near', distance_m: 310 }),
        buildQuestion({ id: 'b', title: 'Far', distance_m: 900 }),
      ]);
      expect(houses().map((house) => house.querySelector('.curb')!.textContent)).toEqual([
        expect.stringContaining('310\u00a0m'),
        expect.stringContaining('900\u00a0m'),
      ]);
      expect(caption()).toContain('Near');

      houses()[1].click();
      await harness.fixture.whenStable();

      expect(caption()).toContain('Far');
      expect(page().querySelector('app-street .caption a')!.getAttribute('href')).toBe(
        '/questions/b',
      );
    });

    it('writes real answers in the windows, for the question with the most answers', async () => {
      await open([
        buildQuestion({ id: 'a', answers_count: 1 }),
        buildQuestion({ id: 'b', answers_count: 2 }),
      ]);
      answer('/questions/b/answers', {
        answers: [
          {
            id: 'a1',
            content: 'Oui, au coin de la rue.',
            distance_m: 200,
            author: AMINE,
            created_at: '2026-12-27T10:00:00Z',
          },
        ],
        next_page: false,
      });
      await harness.fixture.whenStable();

      expect(page().querySelector('app-neighbours li')!.textContent).toContain(
        'Oui, au coin de la rue.',
      );
    });

    it('keeps the street when the server does not answer', async () => {
      await harness.navigateByUrl('/');
      refuse(server, '/questions', 503, 'service_unavailable');
      await harness.fixture.whenStable();

      expect(page().querySelectorAll('app-street app-house')).toHaveLength(5);
      expect(caption()).toContain(TEXTS.errors['service_unavailable']);
    });

    it('shows who can answer when the red dot moves', async () => {
      await open();
      const ruler = page().querySelector<HTMLInputElement>('app-reach-ruler input')!;
      const allowed = () =>
        [...page().querySelectorAll('app-reach-ruler li')].map((reach) =>
          reach.textContent!.includes(TEXTS.home.canAnswer),
        );
      expect(allowed()).toEqual([false, true, true]);

      ruler.value = '4';
      ruler.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();

      expect(allowed()).toEqual([false, false, true]);
    });

    it('starts in the district the person chooses', async () => {
      await open();
      await click('Agdal');

      expect(TestBed.inject(Router).url).toBe('/autour');
      const { request } = server.expectOne((sent) => sent.url === '/api/v1/questions');
      expect(request.params.get('lat')).toBe('33.99831');
    });
  });

  describe('Information', () => {
    it.each(INFO_PAGES)('opens $path', async ({ path, title, sections }) => {
      await harness.navigateByUrl(`/${path}`);

      expect(page().querySelector('h1')!.textContent).toBe(title);
      expect(page().querySelectorAll('h2')).toHaveLength(sections.length);
    });
  });

  describe('Profile', () => {
    const choose = async (selector: string) => {
      page().querySelector<HTMLInputElement>(selector)!.click();
      await harness.fixture.whenStable();
    };

    it('goes from day to night, and remembers it', async () => {
      await harness.navigateByUrl('/profil');
      expect(document.documentElement.dataset['bsTheme']).toBe('light');

      await choose('.scenes label:last-child input');

      expect(document.documentElement.dataset['bsTheme']).toBe('dark');
      expect(localStorage.getItem('theme')).toBe('"dark"');
    });

    it('suggests the chosen reach for the next question', async () => {
      await harness.navigateByUrl('/profil');
      await choose('#reach-3');
      await harness.navigateByUrl('/questions/nouvelle');

      expect(page().querySelector<HTMLInputElement>('#reach-3')!.checked).toBe(true);
    });

    it('shows the preferences to a visitor, without the forms of the account', async () => {
      await harness.navigateByUrl('/profil');

      expect(text()).toContain(TEXTS.profile.visitor);
      expect(page().querySelector('#display-name')).toBeNull();
    });

    it('changes the name of the account', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/profil');
      expect(page().querySelector<HTMLInputElement>('#display-name')!.value).toBe('Amine');

      write('#display-name', 'Amine B.');
      await click(TEXTS.profile.saveName);
      answer('/me', { ...AMINE, display_name: 'Amine B.' });

      expect(TestBed.inject(Session).user()!.display_name).toBe('Amine B.');
      expect(TestBed.inject(Notices).current()!.text).toBe(TEXTS.profile.nameSaved);
    });

    it('explains why the name of a demo account does not change', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/profil');
      write('#display-name', 'Somebody else');
      await click(TEXTS.profile.saveName);
      refuse(server, '/me', 403, 'demo_account');

      expect(TestBed.inject(Notices).current()!.text).toBe(TEXTS.errors['demo_account']);
      expect(TestBed.inject(Session).user()!.display_name).toBe('Amine');
    });

    it('says under the field that the current password is wrong', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/profil');
      write('#current-password', 'wrong');
      write('#new-password', 'another long password');
      page().querySelector('app-password-form form')!.dispatchEvent(new Event('submit'));
      refuse(server, '/me/password', 422, 'validation_failed', {
        current_password: [{ code: 'wrong' }],
      });
      await harness.fixture.whenStable();

      expect(page().querySelector('#current-password-error')!.textContent).toContain(
        TEXTS.fieldErrors['wrong'],
      );
    });

    it('signs out', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/profil');
      await click(TEXTS.nav.signOut);
      answer('/session', null);
      await harness.fixture.whenStable();

      expect(TestBed.inject(Session).user()).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/');
    });
  });

  describe('Search', () => {
    const url = '/recherche?texte=' + encodeURIComponent('صيدلية');

    it('starts from the list, and shows the results in the order of the server', async () => {
      await harness.navigateByUrl('/autour');
      write('#search', '  pharmacie ');
      page().querySelector('app-search-box form')!.dispatchEvent(new Event('submit'));
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/recherche?texte=pharmacie');

      answer('/questions/search', {
        questions: [
          buildQuestion({ id: 'a', title: 'Far', distance_m: 5_000 }),
          buildQuestion({ id: 'b', title: 'Near' }),
        ],
        by_meaning: true,
        sure: true,
      });
      await harness.fixture.whenStable();

      const titles = page().querySelectorAll('app-question-item h2');
      expect([...titles].map((title) => title.textContent?.trim())).toEqual(['Far', 'Near']);
      expect(text()).not.toContain(TEXTS.search.wordsOnly);
    });

    it('says when the questions are only the closest ones, and offers to ask', async () => {
      await harness.navigateByUrl(url);
      answer('/questions/search', { questions: [buildQuestion()], by_meaning: true, sure: false });
      await harness.fixture.whenStable();

      expect(text()).toContain(TEXTS.search.notSure);
      expect(text()).not.toContain(TEXTS.search.found(1));
      expect(page().querySelector('.page a[href="/questions/nouvelle"]')).not.toBeNull();
    });

    it('says when only the words were searched', async () => {
      await harness.navigateByUrl(url);
      answer('/questions/search', { questions: [], by_meaning: false, sure: false });
      await harness.fixture.whenStable();

      expect(text()).toContain(TEXTS.search.wordsOnly);
      expect(text()).toContain(TEXTS.search.empty);
    });

    it('forgets the previous search when a new one starts', async () => {
      await harness.navigateByUrl(url);
      const [first] = server.match((request) => request.url === '/api/v1/questions/search');
      await harness.navigateByUrl('/recherche?texte=plombier');

      expect(first.cancelled).toBe(true);
      expect(text()).toContain(TEXTS.search.loading);
    });

    it('tries again after an error', async () => {
      await harness.navigateByUrl(url);
      refuse(server, '/questions/search', 503, 'service_unavailable');
      await harness.fixture.whenStable();
      await click(TEXTS.common.retry);

      server.expectOne((request) => request.url === '/api/v1/questions/search');
    });

    it('gives examples, and searches nothing, without words', async () => {
      await harness.navigateByUrl('/recherche');

      expect(text()).toContain('صيدلية');
      server.expectNone((request) => request.url === '/api/v1/questions/search');
    });
  });

  describe('My questions', () => {
    it('asks a visitor to sign in first', async () => {
      await harness.navigateByUrl('/mes-questions');

      expect(TestBed.inject(Router).url).toBe('/connexion?retour=%2Fmes-questions');
    });

    it('lists what I asked, with the number of answers', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/mes-questions');
      answer('/me/questions', {
        questions: [buildQuestion({ title: 'Mine', answers_count: 2 })],
        next_page: false,
      });
      await harness.fixture.whenStable();

      expect(page().querySelector('h2')!.textContent).toContain('Mine');
      expect(text()).toContain('2 réponses');
    });
  });

  describe('Around me', () => {
    it('shows the questions in the order of the server, with the marks they cross', async () => {
      await harness.navigateByUrl('/autour');
      answer('/questions', {
        questions: [
          buildQuestion({ id: 'a', title: 'Near', distance_m: 310 }),
          buildQuestion({ id: 'b', title: 'Far', distance_m: 3_912, within_reach: false }),
        ],
        next_page: false,
      });
      await harness.fixture.whenStable();

      expect([...page().querySelectorAll('h2')].map((h) => h.textContent?.trim())).toEqual([
        'Near',
        'Far',
      ]);
      expect([...page().querySelectorAll('.km')].map((mark) => mark.textContent)).toEqual([
        '1 km',
        '3 km',
      ]);
      expect(text()).toContain('3,9\u00a0km');
      expect(text().split(TEXTS.feed.tooFar)).toHaveLength(2);
    });

    it('offers Casablanca when there is nothing around', async () => {
      await harness.navigateByUrl('/autour');
      answer('/questions', { questions: [], next_page: false });
      await harness.fixture.whenStable();
      expect(text()).toContain(TEXTS.feed.empty);

      await click(TEXTS.feed.explore);

      answer('/questions', { questions: [buildQuestion()], next_page: false });
      await harness.fixture.whenStable();
      expect(text()).toContain('Une pharmacie ouverte la nuit ?');
    });

    it('says what is wrong and tries again', async () => {
      await harness.navigateByUrl('/autour');
      refuse(server, '/questions', 503, 'service_unavailable');
      await harness.fixture.whenStable();
      expect(text()).toContain(TEXTS.errors['service_unavailable']);

      await click(TEXTS.common.retry);

      server.expectOne((request) => request.url === '/api/v1/questions');
    });
  });

  describe('Ask', () => {
    it('keeps the draft of a visitor who signs in, then publishes it', async () => {
      await harness.navigateByUrl('/questions/nouvelle');
      write('#title', 'Où est le marché ?');
      write('#content', 'Je cherche des légumes.');
      await click(TEXTS.ask.publish);
      expect(TestBed.inject(Router).url).toBe('/connexion?retour=%2Fquestions%2Fnouvelle');

      write('#email', 'amine@example.com');
      write('#password', 'a long password');
      await click(TEXTS.auth.signIn);
      answer('/session', AMINE);
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/questions/nouvelle');
      expect(page().querySelector<HTMLInputElement>('#title')!.value).toBe('Où est le marché ?');

      await click(TEXTS.ask.publish);
      const request = server.expectOne('/api/v1/questions');
      expect(request.request.body).toEqual({
        title: 'Où est le marché ?',
        content: 'Je cherche des légumes.',
        place_name: 'Centre-ville',
        location: { lat: 33.59062, lng: -7.61391 },
        reach_km: 10,
      });
    });

    describe('with similar questions nearby', () => {
      const search = () => server.match((request) => request.url === '/api/v1/questions/similar');

      beforeEach(async () => {
        // Only the clock of the pause. Angular keeps its own timers.
        vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
        await harness.navigateByUrl('/questions/nouvelle');
      });

      afterEach(() => vi.useRealTimers());

      async function writeAndPause(title: string): Promise<void> {
        write('#title', title);
        TestBed.tick();
        await vi.advanceTimersByTimeAsync(600);
      }

      it('shows them after a pause, not at each letter', async () => {
        write('#title', 'Une pharm');
        TestBed.tick();
        await vi.advanceTimersByTimeAsync(200);
        await writeAndPause('Une pharmacie de nuit');

        const requests = search();
        expect(requests.map(({ request }) => request.params.get('title'))).toEqual([
          'Une pharmacie de nuit',
        ]);
        requests[0].flush({ questions: [buildQuestion({ title: 'أين توجد صيدلية؟' })] });
        TestBed.tick();
        expect(page().querySelector('app-similar-questions a')!.textContent).toContain(
          'أين توجد صيدلية؟',
        );
      });

      it('stays silent after an error, and searches again for the next title', async () => {
        await writeAndPause('Une pharmacie');
        search()[0].flush(null, { status: 500, statusText: 'Error' });
        TestBed.tick();
        expect(page().querySelector('app-similar-questions')!.textContent!.trim()).toBe('');

        await writeAndPause('Une pharmacie de nuit');
        expect(search()).toHaveLength(1);
      });

      it('does not search for a few letters', async () => {
        await writeAndPause('Une');

        expect(search()).toHaveLength(0);
      });
    });

    it('shows the missing fields and sends nothing', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/questions/nouvelle');

      await click(TEXTS.ask.publish);

      expect(text().split(TEXTS.fieldErrors['blank'])).toHaveLength(3);
      expect(document.activeElement?.id ?? '').toBe('title');
      server.expectNone('/api/v1/questions');
    });
  });

  describe('Question', () => {
    async function open(changes = {}): Promise<void> {
      await harness.navigateByUrl('/questions/q1');
      answer('/questions/q1', buildQuestion(changes));
      answer('/questions/q1/answers', { answers: [], next_page: false });
      await harness.fixture.whenStable();
    }

    it('adds my answer to the list', async () => {
      TestBed.inject(Session).start(AMINE);
      await open();
      expect(text()).toContain(TEXTS.question.noAnswer);

      write('#answer', 'Oui, au coin de la rue.');
      await click(TEXTS.question.publish);
      answer('/questions/q1/answers', {
        id: 'a1',
        content: 'Oui, au coin de la rue.',
        distance_m: 0,
        author: AMINE,
        created_at: new Date().toISOString(),
      });
      await harness.fixture.whenStable();

      expect(page().querySelector('app-answer-item')!.textContent).toContain(
        'Oui, au coin de la rue.',
      );
      expect(text()).toContain(TEXTS.question.fromVeryClose);
    });

    it('explains the reach in place of the form when the person is too far', async () => {
      await open({ reach_km: 1, within_reach: false });

      expect(page().querySelector('#answer')).toBeNull();
      expect(text()).toContain(TEXTS.question.tooFar(1));
      expect(text()).toContain('Ma rue, 1\u00a0km');
    });

    it('says when the question does not exist', async () => {
      await harness.navigateByUrl('/questions/unknown');
      refuse(server, '/questions/unknown', 404, 'not_found');
      await harness.fixture.whenStable();

      expect(text()).toContain(TEXTS.errors['not_found']);
    });
  });

  describe('Favorites', () => {
    it('asks a visitor to sign in first', async () => {
      await harness.navigateByUrl('/favoris');

      expect(TestBed.inject(Router).url).toBe('/connexion?retour=%2Ffavoris');
    });

    it('removes a favorite, and puts it back in its place with undo', async () => {
      TestBed.inject(Session).start(AMINE);
      await harness.navigateByUrl('/favoris');
      const questions = ['a', 'b', 'c'].map((id) =>
        buildQuestion({ id, title: id, favorite: true }),
      );
      answer('/favorites', { questions, next_page: false });
      await harness.fixture.whenStable();
      const titles = () => [...page().querySelectorAll('h2')].map((h) => h.textContent?.trim());

      page().querySelectorAll<HTMLElement>('app-like-button button')[1].click();
      answer('/questions/b/favorite', null);
      await harness.fixture.whenStable();
      expect(titles()).toEqual(['a', 'c']);

      TestBed.inject(Notices).current()!.action!.run();
      answer('/questions/b/favorite', null);
      await harness.fixture.whenStable();
      expect(titles()).toEqual(['a', 'b', 'c']);
    });
  });

  describe('Accounts', () => {
    it('gives one message for a wrong email or password', async () => {
      await harness.navigateByUrl('/connexion');
      write('#email', 'amine@example.com');
      write('#password', 'wrong');
      await click(TEXTS.auth.signIn);
      refuse(server, '/session', 401, 'invalid_credentials');
      await harness.fixture.whenStable();

      expect(text()).toContain(TEXTS.errors['invalid_credentials']);
    });

    it('shows under the field that an email is already used', async () => {
      await harness.navigateByUrl('/inscription');
      write('#email', 'amine@example.com');
      write('#password', 'a long password');
      await click(TEXTS.auth.signUp);
      refuse(server, '/users', 409, 'email_taken', { email: [{ code: 'taken' }] });
      await harness.fixture.whenStable();

      expect(page().querySelector('#email-error')!.textContent).toContain(
        TEXTS.fieldErrors['taken'],
      );
    });

    it('shows the password on demand, on both pages', async () => {
      for (const address of ['/connexion', '/inscription']) {
        await harness.navigateByUrl(address);
        const field = page().querySelector<HTMLInputElement>('#password')!;
        write('#password', 'a long password');
        expect(field.type).toBe('password');

        await click(TEXTS.auth.show);
        expect(field.type).toBe('text');
        expect(field.value).toBe('a long password');

        await click(TEXTS.auth.hide);
        expect(field.type).toBe('password');
      }
    });

    it('never sends the person to another site after signing in', async () => {
      await harness.navigateByUrl('/connexion?retour=%2F%2Fevil.example');
      write('#email', 'amine@example.com');
      write('#password', 'a long password');
      await click(TEXTS.auth.signIn);
      answer('/session', AMINE);
      await harness.fixture.whenStable();

      expect(TestBed.inject(Router).url).toBe('/autour');
    });
  });

  describe('Map', () => {
    const near = { lat: 33.592, lng: -7.61 };
    const far = { lat: 33.55, lng: -7.64 };

    async function openFeed(
      questions = [
        buildQuestion({ id: 'a', title: 'Near', location: near }),
        buildQuestion({ id: 'b', title: 'Far', location: far, distance_m: 5_000 }),
      ],
    ): Promise<void> {
      await harness.navigateByUrl('/autour');
      answer('/questions', { questions, next_page: true });
      await harness.fixture.whenStable();
    }

    const highlightedRow = () =>
      page().querySelector('.row-of-ruler.highlighted')?.getAttribute('data-question');

    it('shows the person and the questions with the numbers of the list', async () => {
      await openFeed();

      expect(FakeMap.last.person).toMatchObject({ lat: 33.59062, lng: -7.61391 });
      expect(FakeMap.last.pins.map(({ id, sign }) => id + sign)).toEqual(['a1', 'b2']);
      expect(FakeMap.last.circles.map(({ radiusKm }) => radiusKm)).toEqual([1, 3]);
    });

    it('links the list and the map in both directions', async () => {
      await openFeed();

      page().querySelectorAll('.row-of-ruler')[1].dispatchEvent(new MouseEvent('mouseenter'));
      await harness.fixture.whenStable();
      expect(FakeMap.last.highlighted).toBe('b');

      FakeMap.last.events.pinHovered('a');
      await harness.fixture.whenStable();
      expect(highlightedRow()).toBe('a');
    });

    it('goes to the question chosen on the map', async () => {
      Element.prototype.scrollIntoView = vi.fn();
      await openFeed();

      FakeMap.last.events.pinSelected('b');
      await harness.fixture.whenStable();

      expect(document.activeElement?.textContent?.trim()).toBe('Far');
      expect(page().querySelector('.card-on-map')!.textContent).toContain('Far');
    });

    it('frames the person and the 8 nearest questions, and stays there when the list grows', async () => {
      const list = (from: number, count: number) =>
        Array.from({ length: count }, (_, index) =>
          buildQuestion({
            id: String(from + index),
            location: { lat: 33.5 + from + index, lng: -7 },
          }),
        );
      await openFeed(list(0, 10));
      expect(FakeMap.last.frames.at(-1)).toHaveLength(9);
      const frames = FakeMap.last.frames.length;

      await click(TEXTS.feed.more);
      answer('/questions', { questions: list(10, 5), next_page: false });
      await harness.fixture.whenStable();

      expect(FakeMap.last.pins).toHaveLength(15);
      expect(FakeMap.last.frames).toHaveLength(frames);
    });

    it('says when the background of the map does not load', async () => {
      await openFeed();

      FakeMap.last.events.backgroundLoaded(false);
      await harness.fixture.whenStable();

      expect(text()).toContain(TEXTS.map.failed);
    });

    it('shows the reach of the author around the question', async () => {
      await harness.navigateByUrl('/questions/q1');
      answer('/questions/q1', buildQuestion({ location: near, reach_km: 3 }));
      await harness.fixture.whenStable();

      expect(FakeMap.last.circles).toEqual([{ kind: 'reach', center: near, radiusKm: 3 }]);
    });

    it('moves the question to the point touched, and keeps the name the author wrote', async () => {
      const name = () => page().querySelector<HTMLInputElement>('#place-name')!.value;
      await harness.navigateByUrl('/questions/nouvelle');
      expect(name()).toBe('Centre-ville');

      FakeMap.last.events.pointPicked(far);
      await harness.fixture.whenStable();
      expect(name()).toBe('');
      expect(FakeMap.last.circles[0].center).toEqual(far);

      write('#place-name', 'Rue des Oliviers');
      FakeMap.last.events.pointPicked(near);
      await harness.fixture.whenStable();
      expect(name()).toBe('Rue des Oliviers');
      expect(FakeMap.last.pins[0].location).toEqual(near);
    });

    it('uses a point of the map as the current place', async () => {
      await harness.navigateByUrl('/lieu');
      FakeMap.last.events.pointPicked(far);
      await harness.fixture.whenStable();
      await click(TEXTS.place.usePoint);

      const { request } = server.expectOne((sent) => sent.url === '/api/v1/questions');
      expect(request.params.get('lat')).toBe('33.55');
      expect(text()).toContain(TEXTS.place.pickedPoint);
    });
  });
});
