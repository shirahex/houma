import { Pipe, PipeTransform } from '@angular/core';
import { LANGUAGE } from '../core/language';
import { TEXTS } from './texts';

const WALKING_METRES_PER_MINUTE = 5_000 / 60;

/** Streets turn around the buildings: a walk is about 1.3 times longer than a straight line. */
const STREET_DETOUR = 1.3;

export function formatDistance(metres: number): string {
  // 995 m and more would be rounded to 1000 m.
  if (metres < 995) {
    return `${Math.round(metres / 10) * 10}\u00a0m`;
  }
  return `${(metres / 1_000).toFixed(1).replace('.', TEXTS.common.decimalSign)}\u00a0km`;
}

export function formatWalkingTime(metres: number): string {
  const minutes = Math.max(1, Math.round((metres * STREET_DETOUR) / WALKING_METRES_PER_MINUTE));
  if (minutes < 60) {
    return TEXTS.common.walking(`${minutes}\u00a0min`);
  }
  return TEXTS.common.walking(
    `${Math.floor(minutes / 60)}\u00a0h\u00a0${String(minutes % 60).padStart(2, '0')}`,
  );
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

export function formatTimeAgo(date: string, now = Date.now()): string {
  const format = new Intl.RelativeTimeFormat(LANGUAGE, { numeric: 'auto' });
  const seconds = Math.max(0, (now - Date.parse(date)) / 1_000);
  const unit = UNITS.find(([, size]) => seconds >= size);

  return unit ? format.format(-Math.floor(seconds / unit[1]), unit[0]) : format.format(0, 'second');
}

@Pipe({ name: 'distance' })
export class DistancePipe implements PipeTransform {
  readonly transform = formatDistance;
}

@Pipe({ name: 'walkingTime' })
export class WalkingTimePipe implements PipeTransform {
  readonly transform = formatWalkingTime;
}

@Pipe({ name: 'timeAgo' })
export class TimeAgoPipe implements PipeTransform {
  transform(date: string): string {
    return formatTimeAgo(date);
  }
}
