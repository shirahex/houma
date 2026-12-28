import { signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { ApiError } from './api-error';
import { Page } from './models';

/** A list read page by page, with its loading and error states. */
export class PagedList<T> {
  readonly items = signal<readonly T[]>([]);
  readonly hasMore = signal(false);
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);

  private lastPage = 0;
  private request?: Subscription;

  constructor(private readonly readPage: (page: number) => Observable<Page<T>>) {}

  reload(): void {
    this.lastPage = 0;
    this.items.set([]);
    this.hasMore.set(false);
    this.loadMore();
  }

  loadMore(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);

    this.request = this.readPage(this.lastPage + 1).subscribe({
      next: ({ items, hasMore }) => {
        this.lastPage += 1;
        this.items.update((known) => [...known, ...items]);
        this.hasMore.set(hasMore);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.error.set(error);
        this.loading.set(false);
      },
    });
  }
}
