# Angular Frontend Implementation Plan

**Status:** Phases 2–4 implemented; remaining phases proposed  
**Prepared:** 2026-12-15  
**Scope:** Build the Angular frontend against the currently implemented NaturoConnect backend APIs.

## 1. Compatibility and project baseline

The frontend declares Angular 22.2, TypeScript `~6.0.2`, RxJS `~7.8.0`, and npm `12.2.0`. The checked environment reports Node.js `24.19.0` and npm `12.2.0`.

| Requirement | Project / installed version | Result |
|---|---:|---|
| Node.js | 24.19.0 installed | Compatible with Angular 22's `^24.15.0` range |
| npm | 12.2.0 installed and declared | Compatible |
| TypeScript | `~6.0.2` declared | Compatible with Angular 22's `>=6.0.0 <6.1.0` range |
| RxJS | `~7.8.0` declared | Compatible with Angular 22 |

Reference: [Angular version compatibility](https://angular.dev/reference/versions).

**Action:** Keep the existing versions; no runtime downgrade or dependency change is required. Document the required Node.js and npm versions in the frontend developer setup instructions. Before feature work, install from the existing lockfile and record the baseline result of the frontend build and tests.

## 2. Backend integration boundaries

The backend status and endpoint inventory are maintained in [BACKEND_DEVELOPMENT_STATUS.md](./BACKEND_DEVELOPMENT_STATUS.md). The local API base URL is `http://localhost:5048`, and the backend's current development CORS origin is `http://localhost:4200`.

Currently available frontend-relevant endpoints:

| Feature | Endpoints | Notes |
|---|---|---|
| Authentication | `POST /api/Auth/register`, `POST /api/Auth/login`, `GET /api/Auth/me`, `POST /api/Auth/change-password` | Login returns an access token and user data. Registration assigns the Patient role and does not allow client-selected roles. |
| Patient | `POST /api/Patients/register`, `GET /api/Patients/me`, `PUT /api/Patients/me` | Use patient registration for onboarding that also creates the patient profile. |
| Hospitals | `GET /api/Hospitals`, `GET /api/Hospitals/{hospitalId}`, `POST /api/Hospitals`, `PUT /api/Hospitals/{hospitalId}` | Reads are public. Writes require authorized admin roles and ownership checks. |
| Hospital administrators | `POST /api/HospitalAdmins/hospitals/{hospitalId}/admins`, `GET /api/HospitalAdmins/me`, `PUT /api/HospitalAdmins/me` | Admin creation is Super Admin-only. |

The backend does not currently expose doctor, state/city, appointment, wellness package, or booking APIs. Hospital verification and document storage are also not implemented. Do not simulate these as working frontend features or invent endpoints.

## 3. Implementation phases

### Phase 1 — Establish configuration and baseline

- Confirm dependency installation uses the committed `package-lock.json`.
- Run and record the current Angular build and unit-test baseline.
- Configure environment-specific API base URLs, with `http://localhost:5048` for local development; do not hard-code URLs in feature components.
- Document the development prerequisites: Node.js 24.15+ within the Angular-supported 24.x line and npm 12.2.0.
- Keep the backend CORS origin aligned with the local Angular origin, `http://localhost:4200`.

**Acceptance:** A clean dependency install and the existing build/test commands work with the declared toolchain; API configuration can be changed without editing feature components.

### Phase 2 — App shell, routing, and shared UI (implemented)

- Replace the empty route table with routes for the public home page, sign-in, patient registration, patient profile, hospital directory, and hospital details.
- Create a shared responsive application shell and shared form, loading, empty, and error presentation patterns.
- Add not-found handling and route-level lazy loading where it fits the existing Angular structure.
- Keep the UI keyboard-accessible and usable on small screens.

**Acceptance:** All initial routes resolve to the intended page or a not-found page; shared layout and navigation work at mobile and desktop widths.

**Implementation note:** Patient registration and sign-in are connected to the backend. Patient profile and hospital pages remain presentation previews. The patient dashboard is protected by role guards and contains a dashboard-only wellness-guide teaser labeled "Available soon"; it does not call an LLM.

### Phase 3 — Typed API clients and error handling (implemented)

- Configure Angular `HttpClient` in the application providers.
- Define frontend request/response types corresponding to the backend DTOs; preserve backend field names and nullability.
- Implement focused authentication, patient, and hospital API services.
- Centralize handling of API validation errors, unauthorized/forbidden responses, and unexpected failures without hiding useful server feedback.

**Acceptance:** API client methods use backend-matching request/response types and configured URLs; HTTP failures are normalized without hiding server or validation details.

**Implementation note:** Typed clients and shared HTTP error normalization are in place. Registration and sign-in use the authentication and patient clients; profile and hospital screens are not wired yet. The local development API base is configured; the production API base is intentionally unset until a deployment URL is provided.

### Phase 4 — Patient registration and authentication (implemented)

- Build a patient registration form using the patient registration endpoint and the fields supported by its DTO, including account and optional patient-profile fields.
- Build sign-in using the login endpoint and represent the returned user and access token in a typed authentication state service.
- Use `GET /api/Auth/me` to verify the current user when establishing an authenticated session.
- Add an HTTP interceptor that attaches the bearer token to protected API requests.
- Add route guards for navigation and role-aware presentation. Treat backend authorization as the security boundary, not the guards.
- Add change-password UI only if it is in the initial product scope; wire it to the existing endpoint.

**Token persistence decision:** Memory-only storage was selected. The access token is cleared on logout or expiry and is lost on page reload; no browser persistent storage is used. The backend currently provides 60-minute access tokens and no refresh-token flow.

**Routing implementation note:** Patient and administrator routes are grouped behind child guards; signed-in users are redirected away from sign-in and registration to an authorized return route or their role's default page. Return paths are restricted to known routes for that role. Unauthenticated users are sent to sign-in with an internal return URL, and an expired session redirects from protected pages to sign-in. These client-side guards improve navigation only; backend authorization remains authoritative.

**Acceptance:** Patient registration creates an account and signs the patient in; the shared sign-in redirects according to JWT role; protected patient/admin routes reject unauthenticated or mismatched roles; API calls attach the bearer token only to the configured backend; backend authorization remains authoritative.

### Phase 5 — Patient profile and hospital browsing

- Implement patient profile read/update through `/api/Patients/me` and `PUT /api/Patients/me`.
- Implement the public hospital directory and hospital details using the existing GET endpoints.
- Include loading, empty, validation, and server-error states for each workflow.
- Do not show admin controls to users who cannot perform the corresponding backend operation.

**Acceptance:** Patient profile changes persist through the backend; hospital directory and detail pages display backend data and handle empty or failed responses.

### Phase 6 — Admin screens, conditional on backend readiness

- Begin Super Admin and Hospital Admin navigation and screens only after the initial Super Admin provisioning workflow and expected admin UX are defined.
- Use the existing hospital and hospital-admin endpoints, respecting their role and ownership requirements.
- Keep hospital verification/document workflows out of scope until the backend implements the corresponding data and APIs.
- Add Doctor, State/City, and booking-related screens only after the corresponding backend endpoints and DTO contracts are agreed and available.

**Acceptance:** Admin UI actions correspond to implemented backend operations and show authorization failures explicitly; no unimplemented backend workflow is presented as complete.

### Phase 7 — Verification and release readiness

- Add focused unit tests for authentication state, interceptor behavior, route guards, and key form validation.
- Run the Angular production build and the project's unit tests.
- Validate the end-to-end patient registration, login, profile read/update, and public hospital browsing flows against a running backend.
- Confirm development and production API origins, CORS, HTTPS, and deployment configuration before release.

**Acceptance:** Build and tests pass; the core browser flows work against the API; environment-specific URLs and CORS are verified; known unsupported backend workflows are documented.

## 4. Recommended first release

Deliver Phases 1–5 as the initial patient-and-hospital MVP. Treat Phase 6 as a separate milestone because admin provisioning and several domain APIs are not ready. Do not start appointments, packages, doctor management, hospital verification, or document uploads until their backend contracts exist.

## 5. Dependencies and risks

- Production CORS origins and production API configuration are not yet implemented on the backend.
- The initial Super Admin provisioning process is undefined and blocks meaningful Super Admin-only UI validation.
- No backend automated test or API integration suite was reported; frontend integration testing will require an available backend and database with applicable migrations.
- Token persistence must be decided in light of the current bearer-token-only backend and absence of refresh-token support.
