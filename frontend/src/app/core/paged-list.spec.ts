import { Subject, throwError, of } from 'rxjs';
import { ApiError } from './api-error';
import { Page } from './models';
import { PagedList } from './paged-list';

describe('PagedList', () => {
  it('adds each page after the one before', () => {
    const list = new PagedList((page) => of({ items: [`page ${page}`], hasMore: page < 2 }));

    list.reload();
    expect(list.hasMore()).toBe(true);
    list.loadMore();

    expect(list.items()).toEqual(['page 1', 'page 2']);
    expect(list.hasMore()).toBe(false);
  });

  it('asks for the same page again after an error', () => {
    const asked: number[] = [];
    const list = new PagedList<string>((page) => {
      asked.push(page);
      return asked.length === 1
        ? throwError(() => new ApiError('offline'))
        : of({ items: ['found'], hasMore: false });
    });

    list.reload();
    expect(list.error()?.code).toBe('offline');
    list.loadMore();

    expect(asked).toEqual([1, 1]);
    expect(list.error()).toBeNull();
    expect(list.items()).toEqual(['found']);
  });

  it('ignores an old request that answers after a reload', () => {
    const answers = [new Subject<Page<string>>(), new Subject<Page<string>>()];
    let request = 0;
    const list = new PagedList(() => answers[request++]);

    list.reload();
    list.reload();
    answers[1].next({ items: ['new'], hasMore: false });
    answers[0].next({ items: ['old'], hasMore: false });

    expect(list.items()).toEqual(['new']);
  });
});
