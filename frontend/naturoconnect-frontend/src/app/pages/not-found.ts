import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-not-found-page',
  template: `
    <section class="page-wrap placeholder-page not-found-page">
      <span class="not-found-code">404</span>
      <h1>We couldn't find that page.</h1>
      <p>It may have moved, or the address may be incorrect.</p>
      <a class="page-button page-button--green" routerLink="/">Back to home</a>
    </section>
  `,
})
export class NotFoundPage {}
