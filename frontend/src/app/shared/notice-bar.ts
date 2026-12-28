import { Component, inject } from '@angular/core';
import { Notices } from '../core/notices';
import { TEXTS } from './texts';

@Component({
  selector: 'app-notice-bar',
  // The live region is always in the page: screen readers only announce changes inside it.
  template: `
    <div class="fixed-bottom d-flex justify-content-center p-3 pe-none" role="status">
      @if (notices.current(); as notice) {
        <div class="text-bg-dark rounded d-flex align-items-center gap-3 ps-3 pe-2 py-1 pe-auto">
          <span class="py-2">{{ notice.text }}</span>
          @if (notice.action; as action) {
            <button type="button" class="btn btn-link link-light" (click)="run(action.run)">
              {{ action.label }}
            </button>
          }
          <button
            type="button"
            class="btn-close btn-close-white p-3"
            [attr.aria-label]="texts.close"
            (click)="notices.close()"
          ></button>
        </div>
      }
    </div>
  `,
})
export class NoticeBar {
  protected readonly notices = inject(Notices);
  protected readonly texts = TEXTS.common;

  protected run(action: () => void): void {
    this.notices.close();
    action();
  }
}
