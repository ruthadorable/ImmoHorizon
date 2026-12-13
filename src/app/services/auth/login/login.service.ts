import { HttpClient } from '@angular/common/http';
import { Inject, Injectable ,PLATFORM_ID,computed,inject} from '@angular/core';
import { Observable } from 'rxjs';
import { LoginRequest } from '../../../models/login-request';
import { LoginResponse } from '../../../models/login-response';
import { isPlatformBrowser } from '@angular/common';
import { Route, Router } from '@angular/router';
import { signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { User } from '../../../models/user.model';
@Injectable({
  providedIn: 'root'
})
export class LoginService {

 private readonly url = `${environment.apiUrl}/api/auth`;

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly isBrowser: boolean;

  // Storage keys
  private readonly TOKEN_KEY = 'jwtToken';
  private readonly USER_KEY = 'user';
  private readonly USERNAME_KEY = 'username';
  private readonly ROLE_KEY = 'role';
  private readonly ROLES_KEY = 'roles';

  // Reactive authentication state
  private readonly tokenSignal = signal<string | null>(null);

  public readonly user = signal<User | null>(null);
  public readonly role = signal<string | null>(null);
  public readonly username = signal<string | null>(null);

  public readonly isAuthenticated = computed(
    () => !!this.tokenSignal()
  );

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      this.restoreSession();
    }
  }

  // ==========================
  // AUTHENTICATION API
  // ==========================

  onLogin(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.url}/login`,
      request
    );
  }

  // ==========================
  // SESSION MANAGEMENT
  // ==========================

  setSession(
    jwtToken: string,
    username: string,
    roles: string[],
    user?: User
  ): void {
    if (!this.isBrowser || !jwtToken) return;

    const token = this.normalizeToken(jwtToken);
    const normalizedRoles = roles ?? [];

    const primaryRole = normalizedRoles[0] ?? user?.role ?? null;

    // Persist authentication data
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USERNAME_KEY, username ?? '');

    localStorage.setItem(
      this.ROLES_KEY,
      JSON.stringify(normalizedRoles)
    );

    if (primaryRole) {
      localStorage.setItem(this.ROLE_KEY, primaryRole);
    }

    if (user) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    // Update reactive state
    this.tokenSignal.set(token);
    this.username.set(username ?? '');
    this.role.set(primaryRole);
    this.user.set(user ?? null);
  }

  private restoreSession(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const storedUser = localStorage.getItem(this.USER_KEY);
    const roles = this.getRoles();

    this.tokenSignal.set(token);
    this.username.set(localStorage.getItem(this.USERNAME_KEY));
    this.role.set(
      localStorage.getItem(this.ROLE_KEY) ?? roles?.[0] ?? null
    );

    if (storedUser) {
      try {
        this.user.set(JSON.parse(storedUser));
      } catch {
        this.user.set(null);
        localStorage.removeItem(this.USER_KEY);
      }
    }
  }

  private normalizeToken(token: string): string {
    return token.replace(/^Bearer\s+/i, '').trim();
  }

  // ==========================
  // TOKEN MANAGEMENT
  // ==========================

  setToken(jwtToken: string): void {
    if (!this.isBrowser || !jwtToken) return;

    const token = this.normalizeToken(jwtToken);

    localStorage.setItem(this.TOKEN_KEY, token);
    this.tokenSignal.set(token);
  }

  getToken(): string | null {
  if (!this.isBrowser) {
    return null;
  }

  const token = this.tokenSignal() ??
    localStorage.getItem(this.TOKEN_KEY);

  return token ? this.normalizeToken(token) : null;
  }
  // ==========================
  // ROLE MANAGEMENT
  // ==========================

  setRoles(roles: string[] | string | null): void {
    if (!this.isBrowser) return;

    const normalizedRoles = !roles
      ? []
      : Array.isArray(roles)
        ? roles
        : [roles];

    localStorage.setItem(
      this.ROLES_KEY,
      JSON.stringify(normalizedRoles)
    );

    const primaryRole = normalizedRoles[0] ?? null;

    this.role.set(primaryRole);

    if (primaryRole) {
      localStorage.setItem(this.ROLE_KEY, primaryRole);
    } else {
      localStorage.removeItem(this.ROLE_KEY);
    }
  }

  getRoles(): string[] | null {
    if (!this.isBrowser) return null;

    const roles = localStorage.getItem(this.ROLES_KEY);

    if (!roles) return null;

    try {
      const parsed = JSON.parse(roles);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // ==========================
  // USER MANAGEMENT
  // ==========================

  getUsername(): string | null {
    return this.isBrowser
      ? this.username() ?? localStorage.getItem(this.USERNAME_KEY)
      : null;
  }

  // ==========================
  // AUTHENTICATION STATUS
  // ==========================

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  // ==========================
  // LOGOUT
  // ==========================

  clear(): void {
    if (this.isBrowser) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
      localStorage.removeItem(this.USERNAME_KEY);
      localStorage.removeItem(this.ROLE_KEY);
      localStorage.removeItem(this.ROLES_KEY);

      // Do not clear unrelated sessionStorage data.
    }

    this.tokenSignal.set(null);
    this.user.set(null);
    this.username.set(null);
    this.role.set(null);
  }

  logout(): void {
    localStorage.clear();
    this.clear();
    this.router.navigate(['/home']);
  }
}
