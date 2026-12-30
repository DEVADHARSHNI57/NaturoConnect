import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiHttpError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { resolveAuthenticatedRoute } from '../core/auth/auth-navigation';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiHttpError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Sign-in could not be completed. Please try again.';
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-sign-in-page',
  template: `
    <section class="page-wrap account-layout">
      <div class="account-aside">
        <span class="eyebrow eyebrow--light">Welcome to NaturoConnect</span>
        <h1>Your wellness journey, all in one place.</h1>
        <p>
          Patients and administrators will use the same sign-in. Your assigned role will determine
          which areas you can access after authentication is connected.
        </p>
        <span class="aside-leaf" aria-hidden="true">✳</span>
      </div>
      <div class="account-card">
        <span class="eyebrow">Patient &amp; administrator accounts</span>
        <h2>Sign in</h2>
        <p class="form-intro">
          Enter your account details. You’ll be taken to the area permitted for your assigned role.
        </p>
        <form [formGroup]="signInForm" (ngSubmit)="onSubmit()" novalidate>
          <label class="field-label" for="email">Email address</label>
          <input
            id="email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            formControlName="email"
            maxlength="256"
            [attr.aria-invalid]="(email.dirty || email.touched) && email.invalid"
            aria-describedby="email-errors"
            (input)="clearSubmissionMessage()"
          />
          <div class="field-errors" id="email-errors" aria-live="polite">
            @if ((email.dirty || email.touched) && email.hasError('required')) {
              <span class="field-error">Enter your email address.</span>
            }
            @if ((email.dirty || email.touched) && email.hasError('email')) {
              <span class="field-error">Enter a valid email address.</span>
            }
            @if ((email.dirty || email.touched) && email.hasError('maxlength')) {
              <span class="field-error">Email must be 256 characters or fewer.</span>
            }
          </div>
          <label class="field-label" for="password">Password</label>
          <div class="password-field">
            <input
              id="password"
              [type]="isPasswordVisible() ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="Enter your password"
              formControlName="password"
              [attr.aria-invalid]="(password.dirty || password.touched) && password.invalid"
              aria-describedby="password-errors"
              (input)="clearSubmissionMessage()"
            />
            <button
              id="toggle-password"
              class="password-visibility-toggle"
              type="button"
              [attr.aria-label]="isPasswordVisible() ? 'Hide password' : 'Show password'"
              [attr.aria-pressed]="isPasswordVisible()"
              (click)="isPasswordVisible.update((visible) => !visible)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                @if (!isPasswordVisible()) {
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.1A11 11 0 0 1 12 4.9c5 0 9.3 3.1 10.5 7.1a11.8 11.8 0 0 1-3.1 4.7" />
                  <path d="M6.6 6.6A11.8 11.8 0 0 0 2.5 12c1.2 4 5.5 7.1 9.5 7.1 1.1 0 2.2-.2 3.2-.6" />
                } @else {
                  <path d="M2.5 12s3.5-7.1 9.5-7.1 9.5 7.1 9.5 7.1-3.5 7.1-9.5 7.1-9.5-7.1-9.5-7.1Z" />
                  <circle cx="12" cy="12" r="3" />
                }
              </svg>
            </button>
          </div>
          <div class="field-errors" id="password-errors" aria-live="polite">
            @if ((password.dirty || password.touched) && password.hasError('required')) {
              <span class="field-error">Enter your password.</span>
            }
          </div>
          <button
            class="page-button page-button--green page-button--full"
            type="submit"
            [disabled]="isSubmitting()"
          >
            {{ isSubmitting() ? 'Signing in…' : 'Sign in' }}
          </button>
          @if (submissionMessage()) {
            <p class="form-feedback" role="status">{{ submissionMessage() }}</p>
          }
        </form>
        <p class="form-footnote">New to NaturoConnect? <a routerLink="/register">Create a patient account</a></p>
      </div>
    </section>
  `,
})
export class SignInPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly signInForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(256)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly submissionMessage = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly isPasswordVisible = signal(false);

  protected get email(): FormControl<string> {
    return this.signInForm.controls.email;
  }

  protected get password(): FormControl<string> {
    return this.signInForm.controls.password;
  }

  protected clearSubmissionMessage(): void {
    this.submissionMessage.set('');
  }

  protected onSubmit(): void {
    this.signInForm.markAllAsTouched();

    if (this.signInForm.invalid) {
      this.submissionMessage.set('Please correct the highlighted fields.');
      return;
    }

    const request = this.signInForm.getRawValue();
    this.isSubmitting.set(true);
    this.submissionMessage.set('');

    this.authService
      .login({ email: request.email.trim(), password: request.password })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (session) => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          void this.router.navigateByUrl(resolveAuthenticatedRoute(session.roles, returnUrl));
        },
        error: (error: unknown) => this.submissionMessage.set(getErrorMessage(error)),
      });
  }
}
