import { computed, effect, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { DEFAULT_REACH_KM, REACHES_KM } from './reaches';
import { readSaved, save } from './storage';

export const THEMES = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** index.html reads this one too, to choose the colours before the first image. */
const THEME_KEY = 'theme';
const REACH_KEY = 'default-reach';

/** True when the device asks for dark colours. The tests give their own. */
export const DEVICE_IS_DARK = new InjectionToken('device colours', {
  providedIn: 'root',
  factory: () => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const dark = signal(query.matches);
    query.addEventListener('change', ({ matches }) => dark.set(matches));
    return dark.asReadonly();
  },
});

/** The choices of the person. They stay in the browser, so they work without an account. */
@Injectable({ providedIn: 'root' })
export class Preferences {
  private readonly deviceIsDark = inject(DEVICE_IS_DARK);
  private readonly chosenTheme = signal(known(THEMES, THEME_KEY, 'auto'));
  private readonly chosenReachKm = signal<number>(known(REACHES_KM, REACH_KEY, DEFAULT_REACH_KM));

  readonly theme = this.chosenTheme.asReadonly();
  /** The reach suggested for a new question. */
  readonly reachKm = this.chosenReachKm.asReadonly();
  readonly isDark = computed(() =>
    this.theme() === 'auto' ? this.deviceIsDark() : this.theme() === 'dark',
  );

  constructor() {
    effect(() => {
      document.documentElement.dataset['bsTheme'] = this.isDark() ? 'dark' : 'light';
    });
  }

  useTheme(theme: Theme): void {
    this.chosenTheme.set(theme);
    save(localStorage, THEME_KEY, theme);
  }

  useReach(km: number): void {
    this.chosenReachKm.set(km);
    save(localStorage, REACH_KEY, km);
  }
}

/** The saved value, unless it is missing or no longer exists. */
function known<T>(values: readonly T[], key: string, fallback: T): T {
  const saved = readSaved<T>(localStorage, key);
  return saved !== null && values.includes(saved) ? saved : fallback;
}
