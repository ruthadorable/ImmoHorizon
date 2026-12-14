import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReservationVisite } from '../../models/reservation-visite.model';
import { VisitResponse } from '../../models/visit-response.model';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiUrl = `${environment.apiUrl}/api/reservation-visite`; 
  private http= inject(HttpClient); 

  constructor() { }


  creerReservation(
    reservation: ReservationVisite,
    documents: File[] = []
  ): Observable<ReservationVisite> {

    const formData = new FormData();

    // Informations de la réservation
    formData.append(
      'reservation',
      new Blob(
        [JSON.stringify(reservation)],
        { type: 'application/json' }
      )
    );

    // Documents facultatifs
    documents.forEach(document => {
      formData.append('documents', document);
    });

    return this.http.post<ReservationVisite>(
      `${this.apiUrl}/creer`,
      formData
    );
  }

  /**
   * Get authenticated user's visits
   */
  getMesVisites(): Observable<VisitResponse[]> {
    return this.http.get<VisitResponse[]>(
      `${this.apiUrl}/mes-visites`
    );
  }

  getVisiteById(id: number): Observable<ReservationVisite> {
    return this.http.get<ReservationVisite>(
      `${this.apiUrl}/${id}`
    );
  }

    // Update visit status
  updateStatus(
    idReservation: number,
    statut: string
  ): Observable<ReservationVisite> {

    return this.http.put<ReservationVisite>(
      `${this.apiUrl}/${idReservation}/statut`,
      { statut }
    );
  }

  // Delete reservation
  deleteReservation(idReservation: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${idReservation}`
    );
  }


}
