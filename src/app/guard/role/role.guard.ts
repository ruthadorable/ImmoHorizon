import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateFn,
  GuardResult,
  MaybeAsync,
  Router,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { Observable ,} from 'rxjs/internal/Observable';
import { LoginService } from '../../services/auth/login/login.service';
export const HasRoleGuard: CanActivateFn = (route, state) => {

  const auth = inject(LoginService);
  const router = inject(Router);

  // 1. Check authentication session
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/home']);
  }

  // 2. Get the current role from the authentication signal
  const userRole = auth.role()?.toUpperCase();

  // 3. Get authorized roles from route configuration
  const allowedRoles = (route.data['roles'] as string[] | undefined)
    ?.map(role => role.toUpperCase()) ?? [];

  console.log('Allowed Roles:', allowedRoles);
  console.log('User Role:', userRole);

  // 4. Check whether the user has the required role
  if (userRole && allowedRoles.includes(userRole)) {
    return true;
  }

  // 5. Redirect unauthorized users
  return router.createUrlTree(['/home']);
};