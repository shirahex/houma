import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <div class="page">
      <h1>{{ texts.titles.notFound }}</h1>
      <p>{{ texts.notFound.text }}</p>
      <a class="btn btn-primary" routerLink="/">{{ texts.notFound.back }}</a>
    </div>
  `,
})
export class NotFoundPage {
  protected readonly texts = TEXTS;
}
