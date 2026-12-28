import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  Account,
  Answer,
  Coordinates,
  Credentials,
  NewAccount,
  NewQuestion,
  Page,
  PasswordChange,
  Question,
  SearchResults,
} from './models';

const API_URL = '/api/v1';

interface QuestionsResponse {
  questions: Question[];
  next_page: boolean;
}

interface AnswersResponse {
  answers: Answer[];
  next_page: boolean;
}

/** The only place that knows the URLs of the API. */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);

  getMe(): Observable<Account> {
    return this.http.get<Account>(`${API_URL}/me`);
  }

  changeName(display_name: string): Observable<Account> {
    return this.http.patch<Account>(`${API_URL}/me`, { display_name });
  }

  changePassword(passwords: PasswordChange): Observable<void> {
    return this.http.patch<void>(`${API_URL}/me/password`, passwords);
  }

  signUp(account: NewAccount): Observable<Account> {
    return this.http.post<Account>(`${API_URL}/users`, account);
  }

  signIn(credentials: Credentials): Observable<Account> {
    return this.http.post<Account>(`${API_URL}/session`, credentials);
  }

  signOut(): Observable<void> {
    return this.http.delete<void>(`${API_URL}/session`);
  }

  getNearbyQuestions({ lat, lng }: Coordinates, page: number): Observable<Page<Question>> {
    return this.getQuestions('/questions', { lat, lng, page });
  }

  getFavorites({ lat, lng }: Coordinates, page: number): Observable<Page<Question>> {
    return this.getQuestions('/favorites', { lat, lng, page });
  }

  getMyQuestions({ lat, lng }: Coordinates, page: number): Observable<Page<Question>> {
    return this.getQuestions('/me/questions', { lat, lng, page });
  }

  getQuestion(id: string, { lat, lng }: Coordinates): Observable<Question> {
    return this.http.get<Question>(`${API_URL}/questions/${id}`, { params: { lat, lng } });
  }

  getSimilarQuestions(title: string, { lat, lng }: Coordinates): Observable<Question[]> {
    return this.http
      .get<{ questions: Question[] }>(`${API_URL}/questions/similar`, {
        params: { title, lat, lng },
      })
      .pipe(map(({ questions }) => questions));
  }

  search(text: string, { lat, lng }: Coordinates): Observable<SearchResults> {
    return this.http.get<SearchResults>(`${API_URL}/questions/search`, {
      params: { text, lat, lng },
    });
  }

  createQuestion(question: NewQuestion): Observable<Question> {
    return this.http.post<Question>(`${API_URL}/questions`, question);
  }

  getAnswers(questionId: string, page: number): Observable<Page<Answer>> {
    return this.http
      .get<AnswersResponse>(`${API_URL}/questions/${questionId}/answers`, { params: { page } })
      .pipe(map(({ answers, next_page }) => ({ items: answers, hasMore: next_page })));
  }

  createAnswer(questionId: string, content: string, { lat, lng }: Coordinates): Observable<Answer> {
    return this.http.post<Answer>(`${API_URL}/questions/${questionId}/answers`, {
      content,
      location: { lat, lng },
    });
  }

  like(questionId: string): Observable<void> {
    return this.http.put<void>(`${API_URL}/questions/${questionId}/favorite`, null);
  }

  unlike(questionId: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/questions/${questionId}/favorite`);
  }

  private getQuestions(
    path: string,
    params: Coordinates & { page: number },
  ): Observable<Page<Question>> {
    return this.http
      .get<QuestionsResponse>(`${API_URL}${path}`, { params: { ...params } })
      .pipe(map(({ questions, next_page }) => ({ items: questions, hasMore: next_page })));
  }
}
