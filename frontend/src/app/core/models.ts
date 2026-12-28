/** The JSON of the API, with the same names as in docs/api.md. */

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Place extends Coordinates {
  name: string;
}

export interface Account {
  id: string;
  email: string;
  display_name: string | null;
}

export interface Author {
  id: string;
  display_name: string | null;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  place_name: string;
  location: Coordinates;
  reach_km: number;
  distance_m: number | null;
  within_reach: boolean | null;
  answers_count: number;
  favorites_count: number;
  favorite: boolean;
  author: Author;
  created_at: string;
}

export interface Answer {
  id: string;
  content: string;
  distance_m: number;
  author: Author;
  created_at: string;
}

export interface NewQuestion {
  title: string;
  content: string;
  place_name: string;
  location: Coordinates;
  reach_km: number;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface NewAccount extends Credentials {
  display_name: string;
}

export interface PasswordChange {
  current_password: string;
  password: string;
}

export interface SearchResults {
  questions: Question[];
  /** False when the optional service is off: the API has searched the words only. */
  by_meaning: boolean;
  /** False when the questions are only the closest ones, and may not answer the search. */
  sure: boolean;
}

export interface Page<T> {
  items: T[];
  hasMore: boolean;
}
