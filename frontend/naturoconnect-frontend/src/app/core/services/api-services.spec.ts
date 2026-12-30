import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiHttpError } from './api-error';
import { apiErrorInterceptor } from './api-error.interceptor';
import { AuthApiService } from './auth-api.service';
import { HospitalsApiService } from './hospitals-api.service';
import { PatientApiService } from './patient-api.service';

describe('API services', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('posts login data to the configured auth endpoint', () => {
    const service = TestBed.inject(AuthApiService);
    const credentials = { email: 'patient@example.com', password: 'example-password' };
    let response: unknown;

    service.login(credentials).subscribe((result) => (response = result));

    const request = httpTestingController.expectOne('http://localhost:5048/api/Auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(credentials);
    request.flush({
      accessToken: 'access-token',
      user: { id: 8, userName: 'Patient', email: 'patient@example.com', phoneNumber: null },
    });

    expect(response).toEqual({
      accessToken: 'access-token',
      user: { id: 8, userName: 'Patient', email: 'patient@example.com', phoneNumber: null },
    });
  });

  it('loads the patient profile from the authenticated me endpoint', () => {
    const service = TestBed.inject(PatientApiService);
    let response: unknown;

    service.getMyProfile().subscribe((result) => (response = result));

    const request = httpTestingController.expectOne('http://localhost:5048/api/Patients/me');
    expect(request.request.method).toBe('GET');
    request.flush({ patientId: 21, dateOfBirth: null, gender: null });

    expect(response).toEqual({ patientId: 21, dateOfBirth: null, gender: null });
  });

  it('loads the public hospital directory', () => {
    const service = TestBed.inject(HospitalsApiService);
    let response: unknown;

    service.getAll().subscribe((result) => (response = result));

    const request = httpTestingController.expectOne('http://localhost:5048/api/Hospitals');
    expect(request.request.method).toBe('GET');
    request.flush([{ hospitalId: 3, name: 'Example Hospital', cityId: 4 }]);

    expect(response).toEqual([{ hospitalId: 3, name: 'Example Hospital', cityId: 4 }]);
  });

  it('surfaces normalized API errors to the caller', () => {
    const service = TestBed.inject(AuthApiService);
    let receivedError: unknown;

    service.login({ email: 'patient@example.com', password: 'incorrect' }).subscribe({
      error: (error: unknown) => (receivedError = error),
    });

    const request = httpTestingController.expectOne('http://localhost:5048/api/Auth/login');
    request.flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(receivedError).toBeInstanceOf(ApiHttpError);
    expect(receivedError).toMatchObject({
      status: 401,
      title: 'Authentication required',
    });
  });
});
