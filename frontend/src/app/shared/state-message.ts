import { booleanAttribute, Component, input, output } from '@angular/core';
import { LitWindow } from './lit-window';

/** Loading, empty and error states: one sentence and, when it helps, one action. */
@Component({
  selector: 'app-state-message',
  imports: [LitWindow],
  template: `
    <div class="py-4" role="status">
      <div class="windows" [class.loading]="loading()">
        <app-lit-window dark /><app-lit-window dark /><app-lit-window dark />
      </div>
      <p class="mb-2">{{ text() }}</p>
      @if (action(); as label) {
        <button type="button" class="btn btn-outline-primary" (click)="actionClick.emit()">
          {{ label }}
        </button>
      }
    </div>
  `,
  styleUrl: './state-message.scss',
})
export class StateMessage {
  readonly text = input.required<string>();
  /** The windows light up one after the other while the page waits. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly action = input<string>();
  readonly actionClick = output();
}
