import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStateService } from '../core/auth/auth-state.service';

@Component({
  imports: [RouterLink],
  selector: 'app-patient-dashboard-page',
  template: `
    <section class="page-wrap dashboard-page" aria-labelledby="dashboard-title">
      <header class="dashboard-welcome">
        <div class="dashboard-welcome-copy">
          <span class="eyebrow">YOUR PATIENT SPACE</span>
          <h1 id="dashboard-title">Welcome back, <span>{{ displayName() }}</span></h1>
          <p>Your wellness journey continues one thoughtful step at a time.</p>
        </div>
        <div class="dashboard-identity" aria-label="Signed-in patient account">
          <span class="dashboard-avatar" aria-hidden="true">{{ initials() }}</span>
          <span class="dashboard-identity-copy">
            <small>Signed in as</small>
            <strong>{{ displayName() }}</strong>
            <span>Patient account</span>
          </span>
        </div>
      </header>

      <section class="dashboard-hero" aria-labelledby="dashboard-hero-title">
        <div class="dashboard-hero-copy">
          <span class="dashboard-hero-kicker">
            <span class="dashboard-hero-kicker-dot" aria-hidden="true"></span>
            A THOUGHTFUL NEXT STEP
          </span>
          <h2 id="dashboard-hero-title">Explore naturopathy care that feels right for you.</h2>
          <p>
            Browse hospitals and discover care options for your wellness journey.
          </p>
          <a class="page-button page-button--green" routerLink="/hospitals">
            Find a hospital <span aria-hidden="true">→</span>
          </a>
        </div>
        <div class="dashboard-hero-art" aria-hidden="true">
          <span class="dashboard-hero-orbit dashboard-hero-orbit--outer"></span>
          <span class="dashboard-hero-orbit dashboard-hero-orbit--inner"></span>
          <span class="dashboard-hero-spark">✳</span>
          <span class="dashboard-hero-dot dashboard-hero-dot--one"></span>
          <span class="dashboard-hero-dot dashboard-hero-dot--two"></span>
          <span class="dashboard-hero-dot dashboard-hero-dot--three"></span>
        </div>
      </section>

      <section class="dashboard-overview" aria-labelledby="dashboard-overview-title">
        <div class="dashboard-section-heading">
          <div>
            <span class="eyebrow">YOUR SPACE</span>
            <h2 id="dashboard-overview-title">Your account and next steps</h2>
          </div>
          <p>Find your account details and continue exploring NaturoConnect.</p>
        </div>

        <div class="dashboard-overview-grid">
          <article class="dashboard-account-card" aria-labelledby="dashboard-account-title">
            <div class="dashboard-card-heading">
              <div>
                <span class="dashboard-card-kicker">ACCOUNT DETAILS</span>
                <h3 id="dashboard-account-title">{{ displayName() }}</h3>
              </div>
              <span class="dashboard-account-status">
                <span aria-hidden="true"></span>
                Signed in
              </span>
            </div>
            <dl class="dashboard-account-details">
              <div>
                <dt>Email</dt>
                <dd>{{ authState.currentUser()?.email || 'Not provided' }}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{{ authState.currentUser()?.phoneNumber || 'Not provided' }}</dd>
              </div>
            </dl>
          </article>

          <div class="dashboard-action-list" aria-label="Patient shortcuts">
            <a class="dashboard-action-card" routerLink="/hospitals">
              <span class="dashboard-action-icon dashboard-action-icon--hospital" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 20V7.5L12 4l8 3.5V20H4Z" />
                  <path d="M9 20v-5h6v5M9 9h.01M15 9h.01M12 9h.01M12 11v4M10 13h4" />
                </svg>
              </span>
              <span class="dashboard-action-copy">
                <small>DISCOVER</small>
                <strong>Find hospitals</strong>
                <span>Browse naturopathy care options</span>
              </span>
              <span class="dashboard-action-arrow" aria-hidden="true">→</span>
            </a>

            <a class="dashboard-action-card" routerLink="/patient/profile">
              <span class="dashboard-action-icon dashboard-action-icon--profile" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 20c.5-3.4 3.2-5.5 7-5.5s6.5 2.1 7 5.5" />
                </svg>
              </span>
              <span class="dashboard-action-copy">
                <small>YOUR DETAILS</small>
                <strong>Patient profile</strong>
                <span>Profile tools are coming soon</span>
              </span>
              <span class="dashboard-action-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      <button
        class="wellness-guide-fab"
        type="button"
        [attr.aria-label]="
          wellnessGuideOpen() ? 'Close wellness guide information' : 'Open wellness guide information'
        "
        [attr.aria-expanded]="wellnessGuideOpen()"
        aria-controls="wellness-guide-popover"
        (click)="toggleWellnessGuide()"
      >
        <img src="/assets/wellness-guide-icon.png" alt="" width="76" height="76" />
      </button>

      @if (wellnessGuideOpen()) {
        <aside
          id="wellness-guide-popover"
          class="wellness-guide-popover"
          role="status"
          aria-live="polite"
        >
          <span class="coming-soon"><span></span>Available soon</span>
          <h2>NaturoConnect Wellness Guide</h2>
          <p>
            This guide is being prepared and is not connected to an AI service yet. It will not
            replace advice from a qualified healthcare professional.
          </p>
        </aside>
      }
    </section>
  `,
})
export class PatientDashboardPage {
  protected readonly authState = inject(AuthStateService);
  protected readonly wellnessGuideOpen = signal(false);
  protected readonly displayName = computed(() => {
    const user = this.authState.currentUser();
    const userName = user?.userName?.trim();
    if (userName) {
      return userName;
    }

    return user?.email?.split('@')[0]?.trim() || 'Patient';
  });
  protected readonly initials = computed(() => {
    const words = this.displayName().split(/\s+/).filter(Boolean);
    if (words.length > 1) {
      return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
    }

    return words[0]?.slice(0, 2).toUpperCase() || 'NC';
  });

  protected toggleWellnessGuide(): void {
    this.wellnessGuideOpen.update((isOpen) => !isOpen);
  }
}
