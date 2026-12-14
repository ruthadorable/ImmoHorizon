import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { VisitResponse } from '../../../models/visit-response.model';
import { ReservationService } from '../../../services/reservation/reservation.service';
import { Bien } from '../../../models/bien.model';
import { Router } from '@angular/router';
import { switchMap, of, forkJoin, map, catchError, finalize } from 'rxjs';
import { BienService } from '../../../services/biens/bien.service';

@Component({
  selector: 'app-mes-visites',
  imports: [CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule],
  templateUrl: './mes-visites.component.html',
  styleUrl: './mes-visites.component.css'
})
export class MesVisitesComponent {
  
  private reservationService = inject(ReservationService);
  private biensService = inject(BienService);
  private router = inject(Router);

  // Visits
  visits: VisitResponse[] = [];

  // Properties associated with visits
  biensMap: { [id: number]: Bien } = {};

  // Loading and error states
  loadingVisits = false;
  visitsError = false;

  ngOnInit(): void {
    this.loadMesVisites();
  }

  /**
   * Load authenticated user's visits.
   */
  loadMesVisites(): void {

    this.loadingVisits = true;
    this.visitsError = false;

    this.reservationService.getMesVisites().pipe(

      switchMap((visits: VisitResponse[]) => {

        this.visits = visits ?? [];

        if (this.visits.length === 0) {
          return of([]);
        }

        // Get unique property IDs to avoid duplicate requests
        const bienIds = [
          ...new Set(
            this.visits
              .map(visit => visit.bienId)
              .filter((id): id is number => id != null)
          )
        ];

        if (bienIds.length === 0) {
          return of([]);
        }

        // Retrieve associated properties
        return forkJoin(
          bienIds.map(id =>
            this.biensService.getPropertyById(id).pipe(
              map(bien => ({ id, bien })),
              catchError(error => {
                console.error(`Unable to load property ${id}:`, error);
                return of(null);
              })
            )
          )
        );
      }),

      finalize(() => {
        this.loadingVisits = false;
      })

    ).subscribe({

      next: (results) => {

        this.biensMap = {};

        results.forEach(result => {
          if (result) {
            this.biensMap[result.id] = result.bien;
          }
        });

        console.log('Visits loaded:', this.visits);
        console.log('Properties loaded:', this.biensMap);
      },

      error: (error) => {

        console.error('Error loading visits:', error);

        this.visitsError = true;
        this.visits = [];
        this.biensMap = {};
      }
    });
  }

  /**
   * Get property image.
   */
  getBienImage(bienId: number): string {

    const bien = this.biensMap[bienId];

    if (!bien?.images?.length) {
      return 'assets/images/property-placeholder.jpg';
    }

    const image: any = bien.images[0];

    return typeof image === 'string'
      ? image
      : image.url || 'assets/images/property-placeholder.jpg';
  }

  /**
   * Get property address.
   */
  getBienAdress(bienId: number): string {

    const bien = this.biensMap[bienId];

    if (!bien) {
      return 'Address unavailable';
    }

    return [
      bien.rue,
      bien.numero,
      bien.commune
    ].filter(Boolean).join(', ') || 'Address unavailable';
  }

  /**
   * Open visit details.
   */
  openVisit(visitId: number): void {

    this.router.navigate([
      '/profile/visits',
      visitId
    ]);
  }
  }
