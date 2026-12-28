import { Injectable } from '@angular/core';
import { readSaved, save } from './storage';

/** Keeps what the person is writing, for example while they sign in. Closing the tab forgets it. */
@Injectable({ providedIn: 'root' })
export class Drafts {
  read<T>(name: string): T | null {
    return readSaved<T>(sessionStorage, `draft-${name}`);
  }

  save(name: string, draft: unknown): void {
    save(sessionStorage, `draft-${name}`, draft);
  }

  remove(name: string): void {
    sessionStorage.removeItem(`draft-${name}`);
  }
}
