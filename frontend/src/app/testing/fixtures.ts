import { HttpTestingController } from '@angular/common/http/testing';
import { Account, Question } from '../core/models';

export const AMINE: Account = { id: 'u1', email: 'amine@example.com', display_name: 'Amine' };

export function buildQuestion(changes: Partial<Question> = {}): Question {
  return {
    id: 'q1',
    title: 'Une pharmacie ouverte la nuit ?',
    content: "Je viens d'arriver.",
    place_name: 'Gauthier',
    location: { lat: 33.58983, lng: -7.63063 },
    reach_km: 10,
    distance_m: 310,
    within_reach: true,
    answers_count: 0,
    favorites_count: 4,
    favorite: false,
    author: { id: 'u2', display_name: null },
    created_at: '2026-12-27T10:00:00Z',
    ...changes,
  };
}

/** Answers the pending request to this path with an error in the shape of the API. */
export function refuse(
  server: HttpTestingController,
  path: string,
  status: number,
  code: string,
  fields = {},
): void {
  server
    .expectOne((request) => request.url === `/api/v1${path}`)
    .flush({ error: { code, message: '', fields } }, { status, statusText: 'Refused' });
}
