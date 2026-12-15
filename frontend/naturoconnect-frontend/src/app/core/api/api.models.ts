export interface RegisterRequest {
  userName: string;
  email: string;
  phoneNumber: string | null;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UserResponse {
  id: number;
  userName: string | null;
  email: string | null;
  phoneNumber: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: UserResponse;
}

export interface PatientRegistrationRequest extends RegisterRequest {
  dateOfBirth: string | null;
  gender: string | null;
}

export interface PatientResponse {
  patientId: number;
  dateOfBirth: string | null;
  gender: string | null;
}

export interface PatientUpdateRequest {
  dateOfBirth: string | null;
  gender: string | null;
}

export interface HospitalListItem {
  hospitalId: number;
  name: string;
  cityId: number;
}

export interface HospitalResponse {
  hospitalId: number;
  name: string;
  address: string;
  cityId: number;
}

export interface HospitalCreateRequest {
  name: string;
  address: string;
  cityId: number;
}

export interface HospitalUpdateRequest {
  name?: string | null;
  address?: string | null;
  cityId?: number | null;
}
