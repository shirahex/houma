import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TEXTS } from './texts';

/** A few words in any language. Sends the person to the page of the results. */
@Component({
  selector: 'app-search-box',
  template: `
    <form role="search" (submit)="search($event, field.value)">
      <label class="visually-hidden" for="search">{{ texts.label }}</label>
      <input
        #field
        id="search"
        class="form-control"
        type="search"
        enterkeyhint="search"
        maxlength="120"
        dir="auto"
        [placeholder]="texts.label"
        [value]="text()"
      />
      <button class="btn btn-primary">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21" />
        </svg>
        <span class="visually-hidden">{{ texts.submit }}</span>
      </button>
    </form>
  `,
  styles: `
    :host {
      display: block;
    }
    form {
      display: flex;
    }
    input {
      border-end-end-radius: 0;
      border-start-end-radius: 0;
    }
    button {
      min-width: 52px;
      border-end-start-radius: 0;
      border-start-start-radius: 0;
    }
    svg {
      fill: none;
      stroke: currentcolor;
      stroke-linecap: round;
      stroke-width: 2.4;
    }
  `,
})
export class SearchBox {
  private readonly router = inject(Router);

  readonly text = input('');

  protected readonly texts = TEXTS.search;

  protected search(event: Event, value: string): void {
    // Without this, the browser would load the page again.
    event.preventDefault();
    const text = value.trim();
    if (text) {
      void this.router.navigate(['/recherche'], { queryParams: { texte: text } });
    }
  }
}
