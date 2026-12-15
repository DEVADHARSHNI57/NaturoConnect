const routes = {
  accessDenied: '/access-denied',
  admin: '/admin',
  patient: '/patient',
  patientDashboard: '/patient/dashboard',
  patientProfile: '/patient/profile',
} as const;

const patientReturnPaths = [
  routes.patient,
  routes.patientDashboard,
  routes.patientProfile,
] as const;

const adminReturnPaths = [routes.admin] as const;

function containsPath(paths: readonly string[], path: string | undefined): boolean {
  return path !== undefined && paths.includes(path);
}

export function getDefaultAuthenticatedRoute(roles: readonly string[]): string {
  if (roles.includes('SuperAdmin') || roles.includes('HospitalAdmin')) {
    return routes.admin;
  }

  if (roles.includes('Patient')) {
    return routes.patientDashboard;
  }

  return routes.accessDenied;
}

export function resolveAuthenticatedRoute(
  roles: readonly string[],
  returnUrl: string | null,
): string {
  const returnPath = returnUrl?.split(/[?#]/, 1)[0];
  const isAdmin = roles.includes('HospitalAdmin') || roles.includes('SuperAdmin');

  if (returnUrl && roles.includes('Patient') && containsPath(patientReturnPaths, returnPath)) {
    return returnUrl;
  }

  if (returnUrl && isAdmin && containsPath(adminReturnPaths, returnPath)) {
    return returnUrl;
  }

  return getDefaultAuthenticatedRoute(roles);
}
