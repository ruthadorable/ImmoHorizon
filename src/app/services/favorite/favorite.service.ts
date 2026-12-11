import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.test';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
private readonly apiUrl = `${environment.apiUrl}/api/favorites`;

  constructor(private http: HttpClient) {}

  // Retrieve all favorite property IDs
  getFavorites(): Observable<number[]> {
    return this.http.get<number[]>(this.apiUrl);
  }

  // Save a property
  saveFavorite(bienId: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${bienId}`,
      {}
    );
  }

  // Remove a property
  removeFavorite(bienId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${bienId}`
    );
  }
}
