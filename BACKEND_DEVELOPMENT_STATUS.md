# NaturoConnect Backend Development Status

**Status reviewed:** 2026-12-15
**Backend project:** `backend/naturoconnect-backend/naturoconnect-backend.csproj`
**Framework:** .NET 10 (`net10.0`), ASP.NET Core, EF Core/Identity/JWT packages 10.0.16. This is not a .NET 8 project.

## Verification basis

This status is based on inspecting the active solution project, its source files and configuration, and successfully building that project. A successful build verifies compilation and dependency wiring; it does not prove that the database is available, migrations have been applied, or endpoints work against live data. No backend automated test project or API integration test suite was found in the inspected project.

## Implemented

### Application setup and configuration

- `Program.cs` configures SQL Server `ApplicationDbContext`, ASP.NET Core Identity with integer keys, JWT bearer authentication/validation, authorization, dependency injection, controllers, OpenAPI in Development, CORS, and exception handling.
- JWT issuer and audience are in the active project's `appsettings.json`. The signing key is not checked into settings; the active `.csproj` has a `UserSecretsId`, and the Development launch profile sets `ASPNETCORE_ENVIRONMENT=Development` so `WebApplication.CreateBuilder(args)` loads User Secrets.
- JWT validation checks issuer, audience, signature, and lifetime. The configured Angular development CORS origin is `http://localhost:4200`, and CORS is ordered before authentication and authorization.
- `ExceptionHandlingMiddleware` logs unhandled exceptions and formats common validation, not-found, authorization, and unexpected errors as ProblemDetails.

### Identity and authentication

- `User` and `Role` derive from ASP.NET Core Identity types; Identity persistence uses EF Core.
- `AuthService` implements user registration, login, current-user retrieval, password change, and JWT issuance.
- Password creation and verification use Identity APIs; application code does not persist plain-text passwords.
- Registration prevents duplicate email and assigns the `Patient` role. It does not accept a client-selected role. The service ensures the three role records exist when registration runs; there is no startup role/user seeding or initial Super Admin provisioning workflow.
- JWTs include user ID (`sub`) and role claims and expire after 60 minutes.

### Entities and persistence

- `ApplicationDbContext` includes Identity tables and DbSets for `Patient`, `Doctor`, `HospitalAdmin`, `Hospital`, `State`, and `City`, with entity keys and relationships configured.
- EF migrations exist for the initial model and Doctor. Their presence does not establish that migrations have been applied to any database; no database deployment state was verified.
- A generic asynchronous repository provides GetById, GetAll, Add, Update, and Delete. Specialized repositories exist for User, Patient, HospitalAdmin, Hospital, and Doctor.

### Services and controllers

| Area | Implemented behavior | API routes |
|---|---|---|
| Authentication | Register, login, current user, change password | `POST /api/Auth/register`, `POST /api/Auth/login`, `GET /api/Auth/me`, `POST /api/Auth/change-password` |
| Patient | Register patient and Identity account; view/update own profile | `POST /api/Patients/register`, `GET /api/Patients/me`, `PUT /api/Patients/me` |
| Hospitals | Public list/details; Super Admin creates; Super Admin or assigned Hospital Admin updates | `GET /api/Hospitals`, `GET /api/Hospitals/{hospitalId}`, `POST /api/Hospitals`, `PUT /api/Hospitals/{hospitalId}` |
| Hospital administrators | Super Admin creates admin for a hospital; Hospital Admin views/updates own account profile | `POST /api/HospitalAdmins/hospitals/{hospitalId}/admins`, `GET /api/HospitalAdmins/me`, `PUT /api/HospitalAdmins/me` |
| Doctors | Entity, DbSet, Hospital relationship, EF migration, repository | No Doctor service or API controller currently exists |

Authorization/ownership checks observed in service code:

- Patient profile queries derive the user from the authenticated principal and filter by that user's ID; DTOs do not let callers select a patient account to update.
- Hospital updates check for Super Admin or an association matching both the current user ID and requested hospital ID.
- Hospital Admin creation is Super Admin-only and associates the new account with the route hospital ID after validating that hospital exists.

## Partial or constrained functionality

- Hospital update/create and admin creation exist, but there is no hospital verification workflow or document storage/upload implementation. `HospitalVerificationDto` and `HospitalDocumentDto` currently contain only `HospitalId`; the Hospital entity has no verification or document properties.
- There is no Super Admin bootstrap flow. A trusted operator must provision the initial Super Admin separately before Super Admin-only operations can be used.
- Hospital-admin profile update changes Identity account details, not hospital details; the hospital update endpoint is separately resource-checked.
- The CORS policy currently only allows the Angular development origin. Production origin configuration is not implemented.

## Not implemented / backend backlog

These feature areas are not represented by models/services/controllers in the active backend project:

- Appointments / consultation bookings.
- Wellness packages.
- Package bookings.
- Accommodation bookings.
- Doctor service/controller workflows (the repository alone does not expose a working HTTP feature).
- State and City management APIs.
- Hospital verification, document metadata/storage, and review/approval workflow.
- Refresh-token issuance, rotation, or revocation; current access tokens are short-lived but remain valid until expiry.
- Production-specific configuration/deployment checks such as HTTPS enforcement, production CORS origins, database configuration, and secret rotation.

## Angular integration status and handoff

The Angular project now has a responsive Phase 2 UI, Phase 3 typed API clients, and Phase 4 patient authentication. Patient registration calls `POST /api/Patients/register` and then signs in through `POST /api/Auth/login`; the shared sign-in page supports patient and administrator roles. The app verifies the login session with `GET /api/Auth/me`, keeps the access token in memory only, and clears it on logout or token expiry. The bearer-token interceptor attaches tokens only to the configured backend API. Patient routes and the admin landing route have role guards; backend authorization remains authoritative. The dashboard-only wellness-guide placeholder is labeled "Available soon" and does not connect to an LLM. The local development API base is configured; the production API base is intentionally unset pending a deployment URL. Patient profile and hospital pages are still presentation previews and are not wired to the API services. The admin landing page is a placeholder; operational admin workflows and Super Admin provisioning remain undefined.

Suggested integration sequence:

1. Provide the production API URL before deployment; the development base URL is `http://localhost:5048` from the backend Development launch profile. Keep environment-specific URLs outside feature components.
2. Wire patient profile and hospital list/details pages to their typed API services.
3. Add admin workflows only after the initial Super Admin provisioning process and expected role-specific UX are defined.
4. Confirm CORS origin and backend URL in each environment; do not enable credentialed CORS unless cookie authentication is intentionally introduced.

## Recommended next steps

1. Add backend tests for registration/login/password change, JWT role claims and expiry, authorization rules, and patient/hospital ownership boundaries.
2. Provision roles and the initial Super Admin via a documented, secure, idempotent operator workflow.
3. Implement Doctor service/controller and State/City read APIs needed by hospital forms.
4. Define the booking and package domain/data requirements before creating those entities and endpoints.
5. Add migrations for subsequent model changes and explicitly apply/verify them against the intended database.
6. Connect the patient profile and hospital directory/details pages to the existing Angular API clients.
7. Configure production secrets, origins, TLS, logging, and database connection settings, then run end-to-end tests against the deployed environment.
