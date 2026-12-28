import { LANGUAGE } from '../core/language';
import { HouseKind } from './house/houses';
import { ENGLISH_PAGES } from './info-pages.en';
import { FRENCH_PAGES } from './info-pages.fr';

export interface InfoSection {
  title: string;
  paragraphs: string[];
  link?: { label: string; url: string };
}

export interface InfoPageContent {
  /** The same address in both languages, so a shared link always works. */
  path: string;
  title: string;
  house: HouseKind;
  intro: string;
  /** The answers are folded under the questions. */
  folded?: boolean;
  sections: InfoSection[];
}

/** The pages linked at the bottom of the site. They only say what the code really does. */
export const INFO_PAGES: readonly InfoPageContent[] =
  LANGUAGE === 'en' ? ENGLISH_PAGES : FRENCH_PAGES;
