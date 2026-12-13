
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoginService } from '../services/auth/login/login.service';


export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const loginService = inject(LoginService);

  const token = loginService.getToken();

  // Public endpoints
  const publicEndpoints = [
    '/api/auth/login',
    '/api/auth/register'
  ];

  const isPublicEndpoint = publicEndpoints.some(endpoint =>
    req.url.includes(endpoint)
  );

  // Do not attach JWT to public authentication requests
  if (isPublicEndpoint || !token?.trim()) {
    return next(req);
  }

  // Normalize JWT
  const jwt = token.replace(/^Bearer\s+/i, '').trim();

  if (!jwt) {
    return next(req);
  }

  // Attach JWT to the request
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${jwt}`
    }
  });

  return next(authReq);
};
