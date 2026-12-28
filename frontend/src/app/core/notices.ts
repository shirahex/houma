import { Injectable, signal } from '@angular/core';

export interface Notice {
  text: string;
  action?: { label: string; run: () => void };
}

const VISIBLE_MS = 8_000;

/** One short message at the bottom of the screen, with an optional action such as "Annuler". */
@Injectable({ providedIn: 'root' })
export class Notices {
  private readonly shown = signal<Notice | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  readonly current = this.shown.asReadonly();

  show(text: string, action?: Notice['action']): void {
    clearTimeout(this.timer);
    this.shown.set({ text, action });
    this.timer = setTimeout(() => this.close(), VISIBLE_MS);
  }

  close(): void {
    clearTimeout(this.timer);
    this.shown.set(null);
  }
}
