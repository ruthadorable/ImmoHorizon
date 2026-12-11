import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Candidature } from '../../models/candidature.model';

@Injectable({
  providedIn: 'root'
})
export class CandidatureService {

  private http = inject(HttpClient);

  private readonly apiUrl = '/api/candidatures';

  // Retrieve applications belonging to the authenticated user
  getMyCandidatures(): Observable<Candidature[]> {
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
}
