import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStateService } from '../core/auth/auth-state.service';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-dashboard-page',
  template: `
    <section class="page-wrap placeholder-page">
      <span class="eyebrow">Administrator area</span>
      <h1>Welcome, {{ authState.currentUser()?.userName || 'administrator' }}.</h1>
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">✳</span>
        <h2>Your administrator access is active</h2>
        <p>
          Role-based sign-in is connected. Hospital and administrator management screens will be
          added in a later phase.
        </p>
        <a class="page-button page-button--green" routerLink="/hospitals">View public hospitals</a>
      </div>
    </section>
  `,
})
export class AdminDashboardPage {
  protected readonly authState = inject(AuthStateService);
}
