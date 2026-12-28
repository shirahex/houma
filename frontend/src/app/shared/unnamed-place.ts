import { ENGLISH } from './texts.en';
import { FRENCH } from './texts.fr';

/**
 * Tells if a place has no real name, only "Ma position" or "Point choisi". The name is saved with
 * the place, maybe before the person changed the language, so both languages are checked.
 */
export function unnamedPlace(name: string): 'myPosition' | 'pickedPoint' | null {
  for (const { place } of [FRENCH, ENGLISH]) {
    if (name === place.myPosition) {
      return 'myPosition';
    }
    if (name === place.pickedPoint) {
      return 'pickedPoint';
    }
  }
  return null;
}
