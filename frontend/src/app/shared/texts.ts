import { LANGUAGE } from '../core/language';
import { ENGLISH } from './texts.en';
import { FRENCH } from './texts.fr';

/** All the texts of the interface, in the language of the person. */
export const TEXTS = LANGUAGE === 'en' ? ENGLISH : FRENCH;
