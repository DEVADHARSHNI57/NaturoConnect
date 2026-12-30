import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiHttpError } from '../core/api/api-error';
import { PatientRegistrationRequest } from '../core/api/api.models';
import {
  AuthService,
  PatientRegistrationAutoSignInError,
} from '../core/auth/auth.service';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  return !confirmPassword || password === confirmPassword
    ? null
    : { passwordMismatch: true };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof PatientRegistrationAutoSignInError || error instanceof ApiHttpError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Registration could not be completed. Please try again.';
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-register-page',
  template: `
    <section class="page-wrap account-layout account-layout--register">
      <div class="account-aside">
        <span class="eyebrow eyebrow--light">A more connected experience</span>
        <h1>Make room for your wellbeing.</h1>
        <p>Create a patient account to get ready for your NaturoConnect experience.</p>
        <div class="aside-points">
          <span><b aria-hidden="true">✓</b> Keep your patient details together</span>
          <span><b aria-hidden="true">✓</b> Explore naturopathy hospitals</span>
          <span><b aria-hidden="true">✓</b> See your patient dashboard</span>
        </div>
      </div>
      <div class="account-card">
        <span class="eyebrow">Patient registration</span>
        <h2>Create your account</h2>
        <p class="form-intro">Create your account to access the patient dashboard.</p>
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" novalidate>
          <label class="field-label" for="full-name">Name</label>
          <input
            id="full-name"
            type="text"
            autocomplete="name"
            placeholder="Your name"
            formControlName="userName"
            maxlength="256"
            [attr.aria-invalid]="(userName.dirty || userName.touched) && userName.invalid"
            aria-describedby="name-errors"
            (input)="clearMessage()"
          />
          <div class="field-errors" id="name-errors" aria-live="polite">
            @if ((userName.dirty || userName.touched) && userName.hasError('required')) {
              <span class="field-error">Enter your name.</span>
            }
            @if ((userName.dirty || userName.touched) && userName.hasError('pattern')) {
              <span class="field-error">Name cannot contain only spaces.</span>
            }
            @if ((userName.dirty || userName.touched) && userName.hasError('maxlength')) {
              <span class="field-error">Name must be 256 characters or fewer.</span>
            }
          </div>

          <label class="field-label" for="register-email">Email address</label>
          <input
            id="register-email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            formControlName="email"
            maxlength="256"
            [attr.aria-invalid]="(email.dirty || email.touched) && email.invalid"
            aria-describedby="register-email-errors"
            (input)="clearMessage()"
          />
          <div class="field-errors" id="register-email-errors" aria-live="polite">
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

          <div class="field-row">
            <div>
              <label class="field-label" for="phone">Phone number <span>(optional)</span></label>
              <input
                id="phone"
                type="tel"
                autocomplete="tel"
                placeholder="+91 00000 00000"
                formControlName="phoneNumber"
                maxlength="20"
                [attr.aria-invalid]="(phoneNumber.dirty || phoneNumber.touched) && phoneNumber.invalid"
                aria-describedby="phone-errors"
                (input)="clearMessage()"
              />
              <div class="field-errors" id="phone-errors" aria-live="polite">
                @if ((phoneNumber.dirty || phoneNumber.touched) && phoneNumber.hasError('maxlength')) {
                  <span class="field-error">Phone number must be 20 characters or fewer.</span>
                }
              </div>
            </div>
            <div>
              <label class="field-label" for="birth-date">Date of birth <span>(optional)</span></label>
              <input
                id="birth-date"
                type="date"
                autocomplete="bday"
                formControlName="dateOfBirth"
                (input)="clearMessage()"
              />
            </div>
          </div>

          <label class="field-label" for="gender">Gender <span>(optional)</span></label>
          <select id="gender" formControlName="gender" (change)="clearMessage()">
            <option value="">Select an option</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
            <option value="prefer-not-to-say">Prefer not to say</option>
          </select>

          <label class="field-label" for="register-password">Password</label>
          <div class="password-field">
            <input
              id="register-password"
              [type]="isPasswordVisible() ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Create a password"
              formControlName="password"
              maxlength="100"
              [attr.aria-invalid]="(password.dirty || password.touched) && password.invalid"
              aria-describedby="password-errors"
              (input)="clearMessage()"
            />
            <button
              id="toggle-register-password"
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
              <span class="field-error">Create a password.</span>
            }
            @if ((password.dirty || password.touched) && password.hasError('minlength')) {
              <span class="field-error">Password must be at least 8 characters.</span>
            }
            @if ((password.dirty || password.touched) && password.hasError('maxlength')) {
              <span class="field-error">Password must be 100 characters or fewer.</span>
            }
          </div>

          <label class="field-label" for="confirm-password">Confirm password</label>
          <div class="password-field">
            <input
              id="confirm-password"
              [type]="isConfirmPasswordVisible() ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Re-enter your password"
              formControlName="confirmPassword"
              [attr.aria-invalid]="
                (confirmPassword.dirty || confirmPassword.touched) &&
                (confirmPassword.invalid || registerForm.hasError('passwordMismatch'))
              "
              aria-describedby="confirm-password-errors"
              (input)="clearMessage()"
            />
            <button
              id="toggle-confirm-password"
              class="password-visibility-toggle"
              type="button"
              [attr.aria-label]="isConfirmPasswordVisible() ? 'Hide password' : 'Show password'"
              [attr.aria-pressed]="isConfirmPasswordVisible()"
              (click)="isConfirmPasswordVisible.update((visible) => !visible)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                @if (!isConfirmPasswordVisible()) {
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
          <div class="field-errors" id="confirm-password-errors" aria-live="polite">
            @if ((confirmPassword.dirty || confirmPassword.touched) && confirmPassword.hasError('required')) {
              <span class="field-error">Confirm your password.</span>
            }
            @if (
              (confirmPassword.dirty || confirmPassword.touched) &&
              registerForm.hasError('passwordMismatch')
            ) {
              <span class="field-error">Passwords do not match.</span>
            }
          </div>

          <button
            class="page-button page-button--green page-button--full"
            type="submit"
            [disabled]="isSubmitting()"
          >
            {{ isSubmitting() ? 'Creating account…' : 'Create patient account' }}
          </button>
          @if (submissionMessage()) {
            <p class="form-feedback" role="status">{{ submissionMessage() }}</p>
          }
        </form>
        <p class="form-footnote">Already have an account? <a routerLink="/sign-in">Sign in</a></p>
      </div>
    </section>
  `,
})
export class RegisterPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly isSubmitting = signal(false);
  protected readonly submissionMessage = signal('');
  protected readonly isPasswordVisible = signal(false);
  protected readonly isConfirmPasswordVisible = signal(false);

  protected readonly registerForm = new FormGroup(
    {
      userName: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(256)],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email, Validators.maxLength(256)],
      }),
      phoneNumber: new FormControl('', {
        nonNullable: true,
        validators: [Validators.maxLength(20)],
      }),
      dateOfBirth: new FormControl('', { nonNullable: true }),
      gender: new FormControl('', {
        nonNullable: true,
        validators: [Validators.maxLength(30)],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8), Validators.maxLength(100)],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: passwordsMatch },
  );

  protected get userName(): FormControl<string> {
    return this.registerForm.controls.userName;
  }

  protected get email(): FormControl<string> {
    return this.registerForm.controls.email;
  }

  protected get phoneNumber(): FormControl<string> {
    return this.registerForm.controls.phoneNumber;
  }

  protected get password(): FormControl<string> {
    return this.registerForm.controls.password;
  }

  protected get confirmPassword(): FormControl<string> {
    return this.registerForm.controls.confirmPassword;
  }

  protected clearMessage(): void {
    this.submissionMessage.set('');
  }

  protected onSubmit(): void {
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) {
      this.submissionMessage.set('Please correct the highlighted fields.');
      return;
    }

    const values = this.registerForm.getRawValue();
    const request: PatientRegistrationRequest = {
      userName: values.userName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim() || null,
      password: values.password,
      confirmPassword: values.confirmPassword,
      dateOfBirth: values.dateOfBirth || null,
      gender: values.gender || null,
    };

    this.isSubmitting.set(true);
    this.submissionMessage.set('');

    this.authService
      .registerPatient(request)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (session) => {
          if (!session.roles.includes('Patient')) {
            this.authService.logout();
            this.submissionMessage.set(
              'Your account was created, but patient access was not assigned. Please contact support.',
            );
            return;
          }

          void this.router.navigateByUrl('/patient/dashboard');
        },
        error: (error: unknown) => this.submissionMessage.set(getErrorMessage(error)),
      });
  }
}
