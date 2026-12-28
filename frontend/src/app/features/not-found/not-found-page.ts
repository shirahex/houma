import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHead } from '../../shared/page-head';
import { TEXTS } from '../../shared/texts';

@Component({
  selector: 'app-not-found-page',
  imports: [PageHead, RouterLink],
  template: `
    <app-page-head house="medina" nobody>
      <h1>{{ texts.titles.notFound }}</h1>
    </app-page-head>
    <div class="page">
      <p>{{ texts.notFound.text }}</p>
      <a class="btn btn-primary" routerLink="/autour">{{ texts.notFound.back }}</a>
    </div>
  `,
})
export class NotFoundPage {
  protected readonly texts = TEXTS;
}
