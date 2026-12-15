import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-hospital-details-page',
  template: `
    <section class="page-wrap placeholder-page">
      <a class="back-link" routerLink="/hospitals">← Back to hospitals</a>
      <span class="eyebrow">Hospital details</span>
      <h1>Get to know your care options.</h1>
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">✳</span>
        <h2>Hospital information will appear here</h2>
        <p>Details will load from the hospital directory after the frontend is connected to the backend.</p>
        <a class="page-button page-button--green" routerLink="/hospitals">Browse hospitals</a>
      </div>
    </section>
  `,
})
export class HospitalDetailsPage {}
