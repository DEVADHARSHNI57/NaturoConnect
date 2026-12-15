import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { apiErrorInterceptor } from './core/api/api-error.interceptor';
import { AuthStateService } from './core/auth/auth-state.service';
import { authTokenInterceptor } from './core/auth/auth-token.interceptor';
import { LoginResponse } from './core/api/api.models';

function createLoginResponse(
  role: string,
  expiresAt = Math.floor(Date.now() / 1000) + 3600,
): LoginResponse {
  const payload = {
    exp: expiresAt,
    role,
  };
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return {
    accessToken: `header.${encodedPayload}.signature`,
    user: {
      id: 8,
      userName: 'Account User',
      email: 'account@example.com',
      phoneNumber: null,
    },
  };
}

describe('App', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authTokenInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    TestBed.inject(AuthStateService).logout();
  });

  it('renders the responsive app shell and public home page', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.brand-name')?.textContent).toContain('NaturoConnect');
    expect(compiled.querySelector('.menu-toggle')).not.toBeNull();
    expect(compiled.querySelector('h1')?.textContent).toContain('feeling well');
    expect(compiled.querySelector('.ai-card')).toBeNull();
  });

  it('redirects signed-out visitors away from the patient dashboard', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/patient/dashboard');
    fixture.detectChanges();

    expect(router.parseUrl(router.url).root.children['primary'].segments.map((part) => part.path)).toEqual([
      'sign-in',
    ]);
    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe('/patient/dashboard');
  });

  it('redirects signed-in patients away from sign-in and registration', async () => {
    TestBed.inject(AuthStateService).establishSession(createLoginResponse('Patient'));
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/sign-in?returnUrl=%2Fpatient%2Fprofile');
    expect(router.url).toBe('/patient/profile');

    await router.navigateByUrl('/register?returnUrl=%2Fadmin');
    expect(router.url).toBe('/patient/dashboard');

    fixture.destroy();
  });

  it('redirects the patient root to the dashboard and allows guarded child pages', async () => {
    TestBed.inject(AuthStateService).establishSession(createLoginResponse('Patient'));
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/patient');
    expect(router.url).toBe('/patient/dashboard');

    await router.navigateByUrl('/patient/profile');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(router.url).toBe('/patient/profile');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Your profile is coming soon',
    );
  });

  it('returns to sign-in when a patient session expires on a protected route', async () => {
    TestBed.inject(AuthStateService).establishSession(
      createLoginResponse('Patient', Math.floor(Date.now() / 1000) + 1),
    );
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/patient/profile');
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await fixture.whenStable();

    expect(router.parseUrl(router.url).root.children['primary'].segments.map((part) => part.path)).toEqual([
      'sign-in',
    ]);
    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe('/patient/profile');
  });

  it('allows patients to open the dashboard and its wellness guide', async () => {
    const authState = TestBed.inject(AuthStateService);
    authState.establishSession(createLoginResponse('Patient'));
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/patient/dashboard');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(router.url).toBe('/patient/dashboard');
    expect(compiled.querySelector('.dashboard-welcome-copy h1')?.textContent).toContain(
      'Welcome back, Account User',
    );
    expect(compiled.querySelector('.dashboard-account-card')?.textContent).toContain(
      'account@example.com',
    );
    expect(compiled.querySelector('.signed-in-user')?.textContent).toContain('Account User');

    const guideButton = compiled.querySelector('.wellness-guide-fab') as HTMLButtonElement;
    expect(guideButton.querySelector('img')?.getAttribute('src')).toBe(
      '/assets/wellness-guide-icon.png',
    );
    expect(compiled.querySelector('.wellness-guide-popover')).toBeNull();
    guideButton.click();
    fixture.detectChanges();

    expect(guideButton.getAttribute('aria-expanded')).toBe('true');
    expect(compiled.querySelector('.wellness-guide-popover')?.textContent).toContain(
      'Available soon',
    );
  });

  it('routes administrator accounts to the admin area and denies patient pages', async () => {
    const authState = TestBed.inject(AuthStateService);
    authState.establishSession(createLoginResponse('HospitalAdmin'));
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/patient/dashboard');
    fixture.detectChanges();
    expect(router.url).toBe('/access-denied');

    await router.navigateByUrl('/admin');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(router.url).toBe('/admin');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Your administrator access is active',
    );
  });

  it('validates login fields and redirects patients after backend sign-in', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/sign-in?returnUrl=%2Fpatient%2Fprofile');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const submit = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;
    submit.click();
    fixture.detectChanges();

    expect(compiled.querySelector('#email-errors')?.textContent).toContain('Enter your email address.');
    expect(compiled.querySelector('#password-errors')?.textContent).toContain('Enter your password.');

    const email = compiled.querySelector('#email') as HTMLInputElement;
    const password = compiled.querySelector('#password') as HTMLInputElement;
    const passwordToggle = compiled.querySelector('#toggle-password') as HTMLButtonElement;
    expect(password.type).toBe('password');
    expect(passwordToggle.querySelector('path[d="M3 3l18 18"]')).not.toBeNull();
    passwordToggle.click();
    fixture.detectChanges();
    expect(password.type).toBe('text');
    expect(passwordToggle.getAttribute('aria-label')).toBe('Hide password');
    expect(passwordToggle.querySelector('path[d="M3 3l18 18"]')).toBeNull();
    passwordToggle.click();
    fixture.detectChanges();
    expect(password.type).toBe('password');

    email.value = 'not-an-email';
    email.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(compiled.querySelector('#email-errors')?.textContent).toContain('Enter a valid email address.');

    email.value = 'patient@example.com';
    email.dispatchEvent(new Event('input'));
    password.value = 'StrongPass123!';
    password.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    submit.click();

    const loginRequest = httpTestingController.expectOne('http://localhost:5048/api/Auth/login');
    expect(loginRequest.request.body).toEqual({
      email: 'patient@example.com',
      password: 'StrongPass123!',
    });
    loginRequest.flush(createLoginResponse('Patient'));
    httpTestingController
      .expectOne('http://localhost:5048/api/Auth/me')
      .flush({
        id: 8,
        userName: 'Account User',
        email: 'patient@example.com',
        phoneNumber: null,
      });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/patient/profile');
    expect(compiled.textContent).toContain('Your profile is coming soon');
  });

  it('validates patient registration, creates the account, and signs the patient in', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/register');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const submit = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;
    submit.click();
    fixture.detectChanges();
    expect(compiled.querySelector('#name-errors')?.textContent).toContain('Enter your name.');
    expect(compiled.querySelector('#register-email-errors')?.textContent).toContain(
      'Enter your email address.',
    );

    const setInput = (selector: string, value: string): void => {
      const input = compiled.querySelector(selector) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };

    const registerPassword = compiled.querySelector('#register-password') as HTMLInputElement;
    const confirmPassword = compiled.querySelector('#confirm-password') as HTMLInputElement;
    const registerPasswordToggle = compiled.querySelector(
      '#toggle-register-password',
    ) as HTMLButtonElement;
    const confirmPasswordToggle = compiled.querySelector(
      '#toggle-confirm-password',
    ) as HTMLButtonElement;
    expect(registerPasswordToggle.querySelector('path[d="M3 3l18 18"]')).not.toBeNull();
    expect(confirmPasswordToggle.querySelector('path[d="M3 3l18 18"]')).not.toBeNull();
    registerPasswordToggle.click();
    fixture.detectChanges();
    expect(registerPassword.type).toBe('text');
    expect(registerPasswordToggle.querySelector('path[d="M3 3l18 18"]')).toBeNull();
    expect(confirmPassword.type).toBe('password');
    confirmPasswordToggle.click();
    fixture.detectChanges();
    expect(confirmPassword.type).toBe('text');
    registerPasswordToggle.click();
    confirmPasswordToggle.click();
    fixture.detectChanges();
    expect(registerPassword.type).toBe('password');
    expect(confirmPassword.type).toBe('password');

    setInput('#full-name', 'Patient User');
    setInput('#register-email', 'patient@example.com');
    setInput('#register-password', 'StrongPass123!');
    setInput('#confirm-password', 'OtherPass123!');
    fixture.detectChanges();
    expect(compiled.querySelector('#confirm-password-errors')?.textContent).toContain(
      'Passwords do not match.',
    );

    setInput('#confirm-password', 'StrongPass123!');
    setInput('#phone', '+1 555-0100');
    setInput('#birth-date', '1990-05-06');
    const gender = compiled.querySelector('#gender') as HTMLSelectElement;
    gender.value = 'prefer-not-to-say';
    gender.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(compiled.querySelector('#confirm-password-errors')?.textContent).not.toContain(
      'Passwords do not match.',
    );

    submit.click();
    const registrationRequest = httpTestingController.expectOne(
      'http://localhost:5048/api/Patients/register',
    );
    expect(registrationRequest.request.body).toEqual({
      userName: 'Patient User',
      email: 'patient@example.com',
      phoneNumber: '+1 555-0100',
      password: 'StrongPass123!',
      confirmPassword: 'StrongPass123!',
      dateOfBirth: '1990-05-06',
      gender: 'prefer-not-to-say',
    });
    registrationRequest.flush(null, { status: 201, statusText: 'Created' });

    const loginRequest = httpTestingController.expectOne('http://localhost:5048/api/Auth/login');
    loginRequest.flush(createLoginResponse('Patient'));
    httpTestingController
      .expectOne('http://localhost:5048/api/Auth/me')
      .flush({
        id: 8,
        userName: 'Account User',
        email: 'patient@example.com',
        phoneNumber: null,
      });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/patient/dashboard');
  });
});
