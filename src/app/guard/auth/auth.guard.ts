import { ActivatedRouteSnapshot, CanActivate, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from '../../services/auth/login/login.service';
import { Observable } from 'rxjs';

export const AuthGuard: CanActivateFn = (route, state) => {

  const auth = inject(LoginService);
  const router = inject(Router);

  // Check whether the user has an active session
  if (auth.isAuthenticated()) {
    return true;
  }

  // Redirect unauthenticated users
  return router.createUrlTree(['/home']);
};
