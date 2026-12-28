import { Component, input, signal } from '@angular/core';
import { TEXTS } from './texts';

/** Lets people check what they typed, or what the browser filled in. */
@Component({
  selector: 'app-show-password',
  template: `
    <button
      type="button"
      class="btn btn-outline-dark"
      [attr.aria-label]="texts.showPassword"
      [attr.aria-pressed]="visible()"
      (click)="toggle()"
    >
      {{ visible() ? texts.hide : texts.show }}
    </button>
  `,
})
export class ShowPassword {
  readonly field = input.required<HTMLInputElement>();

  protected readonly texts = TEXTS.auth;
  protected readonly visible = signal(false);

  protected toggle(): void {
    this.visible.update((visible) => !visible);
    this.field().type = this.visible() ? 'text' : 'password';
  }
}
