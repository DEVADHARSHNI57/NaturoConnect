import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-access-denied-page',
  template: `
    <section class="page-wrap placeholder-page not-found-page">
      <span class="eyebrow">Account access</span>
      <h1>This area isn’t available for your account.</h1>
      <p>Your sign-in is active, but the account role does not allow access to this page.</p>
      <a class="page-button page-button--green" routerLink="/">Back to home</a>
    </section>
  `,
})
export class AccessDeniedPage {}
