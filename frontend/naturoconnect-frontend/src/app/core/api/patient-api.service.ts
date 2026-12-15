import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  PatientRegistrationRequest,
  PatientResponse,
  PatientUpdateRequest,
} from './api.models';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class PatientApiService {
  private readonly http = inject(HttpClient);

  register(request: PatientRegistrationRequest): Observable<void> {
    return this.http.post<void>(apiUrl('Patients/register'), request);
  }

  getMyProfile(): Observable<PatientResponse> {
    return this.http.get<PatientResponse>(apiUrl('Patients/me'));
  }

  updateMyProfile(request: PatientUpdateRequest): Observable<PatientResponse> {
    return this.http.put<PatientResponse>(apiUrl('Patients/me'), request);
  }
}
