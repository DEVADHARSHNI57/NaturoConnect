import { Routes } from '@angular/router';
import { adminGuard, guestGuard, patientGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  {
    path: '',
    title: 'Natural care, connected | NaturoConnect',
    loadComponent: () => import('./pages/home').then((page) => page.HomePage),
  },
  {
    path: 'sign-in',
    canActivate: [guestGuard],
    title: 'Sign in | NaturoConnect',
    loadComponent: () => import('./pages/sign-in').then((page) => page.SignInPage),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    title: 'Create your account | NaturoConnect',
    loadComponent: () => import('./pages/register').then((page) => page.RegisterPage),
  },
  {
    path: 'patient',
    canActivateChild: [patientGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        title: 'Patient dashboard | NaturoConnect',
        loadComponent: () =>
          import('./pages/patient-dashboard').then((page) => page.PatientDashboardPage),
      },
      {
        path: 'profile',
        title: 'Your profile | NaturoConnect',
        loadComponent: () =>
          import('./pages/patient-profile').then((page) => page.PatientProfilePage),
      },
    ],
  },
  {
    path: 'admin',
    canActivateChild: [adminGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Administrator area | NaturoConnect',
        loadComponent: () =>
          import('./pages/admin-dashboard').then((page) => page.AdminDashboardPage),
      },
    ],
  },
  {
    path: 'access-denied',
    title: 'Access denied | NaturoConnect',
    loadComponent: () =>
      import('./pages/access-denied').then((page) => page.AccessDeniedPage),
  },
  {
    path: 'hospitals',
    title: 'Find naturopathy hospitals | NaturoConnect',
    loadComponent: () =>
      import('./pages/hospital-directory').then((page) => page.HospitalDirectoryPage),
  },
  {
    path: 'hospitals/:hospitalId',
    title: 'Hospital details | NaturoConnect',
    loadComponent: () =>
      import('./pages/hospital-details').then((page) => page.HospitalDetailsPage),
  },
  {
    path: '**',
    title: 'Page not found | NaturoConnect',
    loadComponent: () => import('./pages/not-found').then((page) => page.NotFoundPage),
  },
];
