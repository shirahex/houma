import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_URL = '/api/v1';

export interface Health {
  status: string;
  database: string;
}

/** The only place that knows the URLs of the API. */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);

  getHealth(): Observable<Health> {
    return this.http.get<Health>(`${API_URL}/health`);
  }
}
