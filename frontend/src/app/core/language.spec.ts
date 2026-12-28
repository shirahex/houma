/** The language is read when the files are loaded, so each test loads them again. */
describe('Language', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it('is French at first', async () => {
    const { TEXTS } = await import('../shared/texts');
    const { formatDistance } = await import('../shared/format');

    expect(TEXTS.nav.signIn).toBe('Se connecter');
    expect(formatDistance(3_912)).toBe('3,9\u00a0km');
  });

  it('changes the texts, the numbers and the pages in English', async () => {
    localStorage.setItem('language', '"en"');
    const { TEXTS } = await import('../shared/texts');
    const { formatDistance, formatTimeAgo } = await import('../shared/format');
    const { INFO_PAGES } = await import('../shared/info-pages');

    expect(TEXTS.nav.signIn).toBe('Sign in');
    expect(formatDistance(3_912)).toBe('3.9\u00a0km');
    expect(formatTimeAgo('2026-12-27T10:00:00Z', Date.parse('2026-12-28T12:00:00Z'))).toBe(
      'yesterday',
    );
    expect(INFO_PAGES[0].title).toBe('About');
  });

  it('has the same pages in both languages', async () => {
    const { FRENCH_PAGES } = await import('../shared/info-pages.fr');
    const { ENGLISH_PAGES } = await import('../shared/info-pages.en');
    const shape = (pages: typeof FRENCH_PAGES) =>
      pages.map(({ path, sections }) => [path, sections.map((part) => part.paragraphs.length)]);

    expect(shape(ENGLISH_PAGES)).toEqual(shape(FRENCH_PAGES));
  });

  it('knows a place without a name in both languages', async () => {
    const { unnamedPlace } = await import('../shared/unnamed-place');

    expect(unnamedPlace('Ma position')).toBe('myPosition');
    expect(unnamedPlace('My position')).toBe('myPosition');
    expect(unnamedPlace('Gauthier')).toBeNull();
  });
});
