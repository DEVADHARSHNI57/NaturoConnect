import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-home-page',
  template: `
    <section class="home-hero">
      <div class="page-wrap hero-layout">
        <div class="hero-copy">
          <span class="eyebrow"><span class="eyebrow-dot"></span> Whole-person natural care</span>
          <h1>A more natural path to <span>feeling well.</span></h1>
          <p>
            Find naturopathy hospitals and take the next step in your wellness journey,
            with a little more clarity and connection.
          </p>
          <div class="hero-actions">
            <a class="page-button page-button--green" routerLink="/hospitals">
              Explore hospitals
              <span aria-hidden="true">→</span>
            </a>
            <a class="text-link" routerLink="/register">Create a patient account</a>
          </div>
          <div class="hero-note">
            <span class="note-icon" aria-hidden="true">✦</span>
            <span>Discover care options at your own pace.</span>
          </div>
        </div>

        <div class="hero-art" aria-label="Illustration of a peaceful naturopathy care setting">
          <div class="art-sun"></div>
          <div class="art-circle art-circle--back"></div>
          <div class="art-leaf art-leaf--one"></div>
          <div class="art-leaf art-leaf--two"></div>
          <div class="art-leaf art-leaf--three"></div>
          <div class="art-ground"></div>
          <div class="art-stone art-stone--one"></div>
          <div class="art-stone art-stone--two"></div>
          <div class="art-caption">
            <span class="caption-icon" aria-hidden="true">✳</span>
            <span><strong>Care that sees the whole you</strong><small>Explore natural wellness options</small></span>
          </div>
          <span class="art-spark art-spark--one" aria-hidden="true">✦</span>
          <span class="art-spark art-spark--two" aria-hidden="true">✧</span>
        </div>
      </div>
    </section>

    <section class="intro-section page-wrap" aria-labelledby="intro-title">
      <div class="section-heading">
        <span class="eyebrow">A thoughtful place to begin</span>
        <h2 id="intro-title">Wellness is personal.<br /><span>Finding care can feel simpler.</span></h2>
        <p>Start with the care you are looking for. NaturoConnect helps bring the options into view.</p>
      </div>

      <div class="feature-grid">
        <article class="feature-card">
          <span class="feature-icon feature-icon--mint" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5M8 11h5.5M10.75 8.25v5.5" />
            </svg>
          </span>
          <h3>Explore naturopathy care</h3>
          <p>Browse hospital information and discover care settings that may fit your needs.</p>
          <a routerLink="/hospitals">Find hospitals <span aria-hidden="true">→</span></a>
        </article>
        <article class="feature-card">
          <span class="feature-icon feature-icon--sage" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 20s-7.5-4.3-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.7-7.5 10-7.5 10Z" />
              <path d="M9 12h6M12 9v6" />
            </svg>
          </span>
          <h3>Keep your details together</h3>
          <p>Create a patient account to prepare for a more connected care experience.</p>
          <a routerLink="/register">Get started <span aria-hidden="true">→</span></a>
        </article>
        <article class="feature-card">
          <span class="feature-icon feature-icon--lime" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 19c0-7.2 3.8-12 11-14-1 7.3-4.4 11-11 14Z" />
              <path d="M4 20c2.4-4.2 5.6-7.2 10-10" />
              <path d="M14.5 17.5c2.8-.2 4.6-1.7 5.5-4.5-2.8-.5-4.8.6-5.8 3.2" />
            </svg>
          </span>
          <h3>Move at your own pace</h3>
          <p>Learn about available options and decide what feels right for your journey.</p>
          <a routerLink="/hospitals">Explore care options <span aria-hidden="true">→</span></a>
        </article>
      </div>
    </section>

    <section class="bottom-cta">
      <div class="page-wrap cta-inner">
        <div>
          <span class="eyebrow eyebrow--light">Your next step starts here</span>
          <h2>Find a place to begin.</h2>
          <p>Explore naturopathy hospitals or create an account to see the patient dashboard preview.</p>
        </div>
        <a class="page-button page-button--white" routerLink="/hospitals">Explore hospitals <span aria-hidden="true">→</span></a>
      </div>
    </section>
  `,
})
export class HomePage {}
