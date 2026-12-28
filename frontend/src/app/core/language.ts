import { readSaved, save } from './storage';

export type Language = 'fr' | 'en';

const KEY = 'language';

/**
 * The language of the interface, read once when the app starts. Every text can then be a simple
 * constant: changing the language saves the choice and loads the page again.
 */
export const LANGUAGE: Language = readSaved(localStorage, KEY) === 'en' ? 'en' : 'fr';

export function changeLanguage(language: Language): void {
  save(localStorage, KEY, language);
  location.reload();
}
