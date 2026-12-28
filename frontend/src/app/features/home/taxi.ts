import { Component } from '@angular/core';

/** A small red taxi of Casablanca, with the person who has just arrived. */
@Component({
  selector: 'app-taxi',
  template: `
    <svg viewBox="0 0 200 92" aria-hidden="true">
      <path class="sign" d="M78 4h42v14H78z" />
      <text x="99" y="15">TAXI</text>
      <path
        class="body"
        d="M14 74q-8 0-8-8V50q0-8 9-10l27-4 22-15q5-3 12-3h48q8 0 13 5l17 17 28 6q12 3 12 14v6q0 8-8 8z"
      />
      <path class="glass" d="M52 38l18-12q3-2 8-2h15v14zM100 24h22q5 0 8 3l12 11h-42z" />
      <path class="person" d="M108 38q1-8 8-8t8 8z" />
      <circle class="person" cx="116" cy="29" r="4.5" />
      <path class="trim" d="M6 56h188M97 40v32M106 47h9" />
      <path class="light" d="M182 48l11 4v8h-9z" />
      <g class="wheels">
        <circle cx="48" cy="74" r="16" />
        <circle cx="154" cy="74" r="16" />
      </g>
    </svg>
  `,
  styles: `
    svg {
      display: block;
      width: 100%;
    }
    .body {
      fill: var(--bs-danger);
    }
    .sign,
    .light {
      fill: var(--lamp);
    }
    .glass {
      fill: #dbe5f5;
    }
    .person {
      fill: var(--enamel-edge);
    }
    .trim {
      fill: none;
      stroke: #8d0a1f;
      stroke-width: 2;
    }
    .wheels {
      fill: #cfd4d9;
      stroke: #0f1113;
      stroke-width: 8;
    }
    text {
      font: 600 12px var(--title-font);
      text-anchor: middle;
    }
  `,
})
export class Taxi {}
