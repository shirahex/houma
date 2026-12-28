import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TEXTS } from './texts';

/** Goes from my favorites to my questions, and back. */
@Component({
  selector: 'app-my-lists',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="d-flex gap-4" [attr.aria-label]="texts.mine.lists">
      <a routerLink="/favoris" routerLinkActive="current" ariaCurrentWhenActive="page">{{
        texts.titles.favorites
      }}</a>
      <a routerLink="/mes-questions" routerLinkActive="current" ariaCurrentWhenActive="page">{{
        texts.titles.mine
      }}</a>
    </nav>
  `,
  styles: `
    a {
      padding: 10px 0;
      border-bottom: 3px solid transparent;
      color: #fff;
      text-decoration: none;
    }
    a:hover {
      border-color: #9db7e4;
    }
    .current {
      border-color: #fff;
      font-weight: 600;
    }
  `,
})
export class MyLists {
  protected readonly texts = TEXTS;
}
