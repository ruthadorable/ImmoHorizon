import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Candidature } from '../../models/candidature.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CandidatureService {

  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/candidatures`;
 
  // Retrieve applications belonging to the authenticated user
  getMesCandidatures(): Observable<Candidature[]> {
    return this.http.get<Candidature[]>(
      `${this.apiUrl}/me`
    );
  }

  // Retrieve one application
  getCandidatureById(id: number): Observable<Candidature> {
    return this.http.get<Candidature>(
      `${this.apiUrl}/${id}`
    );
  }

  createCandidature(formData: FormData): Observable<any> {
  return this.http.post<any>(
    `${this.apiUrl}`,
    formData
  );
}
}
