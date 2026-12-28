import { formatDistance } from './format';
import { TEXTS } from './texts';

/** The server rounds the distance of an answer to 100 m, so 0 means "less than 100 m". */
export function fromAbout(metres: number): string {
  return metres === 0 ? TEXTS.question.fromVeryClose : TEXTS.question.from(formatDistance(metres));
}
