import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-hospital-directory-page',
  template: `
    <section class="directory-hero">
      <div class="page-wrap">
        <span class="eyebrow"><span class="eyebrow-dot"></span> Find natural care</span>
        <h1>Explore naturopathy hospitals.</h1>
        <p>Discover hospital information and find a place to start learning about your care options.</p>
      </div>
    </section>
    <section class="page-wrap directory-content">
      <div class="directory-toolbar">
        <div>
          <span class="eyebrow">Hospital directory</span>
          <h2>Care options, all in one place.</h2>
        </div>
        <span class="directory-count">Listings will appear here</span>
      </div>
      <div class="empty-state empty-state--directory">
        <span class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">
            <path d="M8 40V15l16-7 16 7v25M5 40h38M18 20h3m6 0h3m-12 7h3m6 0h3m-9 13V34a5 5 0 0 1 10 0v6" />
          </svg>
        </span>
        <h3>Hospital listings are coming soon</h3>
        <p>The directory will show live hospital information when the frontend is connected to the backend.</p>
        <a class="text-link" routerLink="/">Return to home <span aria-hidden="true">→</span></a>
      </div>
    </section>
  `,
})
export class HospitalDirectoryPage {}
