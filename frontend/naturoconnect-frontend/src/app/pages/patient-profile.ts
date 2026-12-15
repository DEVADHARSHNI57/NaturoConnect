import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-patient-profile-page',
  template: `
    <section class="page-wrap placeholder-page">
      <a class="back-link" routerLink="/patient/dashboard">← Back to dashboard</a>
      <span class="eyebrow">Patient profile</span>
      <h1>Your details, in one place.</h1>
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">◉</span>
        <h2>Your profile is coming soon</h2>
        <p>Your account is active. Profile details and editing will be available here in a future update.</p>
      </div>
    </section>
  `,
})
export class PatientProfilePage {}
