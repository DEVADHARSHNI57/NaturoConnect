import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  HospitalCreateRequest,
  HospitalListItem,
  HospitalResponse,
  HospitalUpdateRequest,
} from './api.models';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class HospitalsApiService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<HospitalListItem[]> {
    return this.http.get<HospitalListItem[]>(apiUrl('Hospitals'));
  }

  getById(hospitalId: number): Observable<HospitalResponse> {
    return this.http.get<HospitalResponse>(apiUrl(`Hospitals/${hospitalId}`));
  }

  create(request: HospitalCreateRequest): Observable<HospitalResponse> {
    return this.http.post<HospitalResponse>(apiUrl('Hospitals'), request);
  }

  update(hospitalId: number, request: HospitalUpdateRequest): Observable<HospitalResponse> {
    return this.http.put<HospitalResponse>(apiUrl(`Hospitals/${hospitalId}`), request);
  }
}
