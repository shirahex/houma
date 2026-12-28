import { Component, input, output } from '@angular/core';

/** Loading, empty and error states: one sentence and, when it helps, one action. */
@Component({
  selector: 'app-state-message',
  template: `
    <div class="py-4" role="status">
      <p class="mb-2">{{ text() }}</p>
      @if (action(); as label) {
        <button type="button" class="btn btn-outline-primary" (click)="actionClick.emit()">
          {{ label }}
        </button>
      }
    </div>
  `,
})
export class StateMessage {
  readonly text = input.required<string>();
  readonly action = input<string>();
  readonly actionClick = output();
}
