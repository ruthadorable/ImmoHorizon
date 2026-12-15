import { Component, inject, OnInit } from '@angular/core';
import { Candidature } from '../../../models/candidature.model';
import { CandidatureService } from '../../../services/candidature/candidature.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { switchMap, of, forkJoin, map, catchError, finalize } from 'rxjs';
import { BienService } from '../../../services/biens/bien.service';
import { Bien } from '../../../models/bien.model';

export interface CandidatureWithBien extends Candidature {
  bien?: Bien;
}
@Component({
  selector: 'app-mes-candidatures',
  imports: [CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule],
  templateUrl: './mes-candidatures.component.html',
  styleUrl: './mes-candidatures.component.css'
})
export class MesCandidaturesComponent implements OnInit {

  private candidatureService = inject(CandidatureService);
  private bienService = inject(BienService);
  private router = inject(Router);

  candidacies: CandidatureWithBien[] = [];

  isLoading = false;
  hasError = false;

  ngOnInit(): void {
    this.loadCandidatures();
  }

  loadCandidatures(): void {
    this.isLoading = true;
    this.hasError = false;

    this.candidatureService.getMesCandidatures().pipe(

      switchMap((candidatures: Candidature[]) => {

        if (!candidatures || candidatures.length === 0) {
          return of([]);
        }

        // Retrieve each associated property using bienId
        return forkJoin(
          candidatures.map(candidature =>
            this.bienService.getPropertyById(candidature.bienId).pipe(

              map((bien: Bien) => ({
                ...candidature,
                bien
              } as CandidatureWithBien)),

              // Keep the candidature even if its property cannot be loaded
              catchError(error => {
                console.error(
                  `Unable to load property ${candidature.bienId}:`,
                  error
                );

                return of({
                  ...candidature,
                  bien: undefined
                } as CandidatureWithBien);
              })
            )
          )
        );
      }),

      finalize(() => {
        this.isLoading = false;
      })

    ).subscribe({
      next: (results: CandidatureWithBien[]) => {
        this.candidacies = results;
        console.log('My candidatures:', this.candidacies);
      },

      error: (error:any )=> {
        console.error('Error loading candidatures:', error);
        this.hasError = true;
        this.candidacies = [];
      }
    });
  }

  openItem(section: string, id: number): void {
    if (section === 'candidacy') {
      this.router.navigate(['/profile/candidacies', id]);
    }
  }

  retry(): void {
    this.loadCandidatures();
  }

  getBienImage(bien?: Bien): string {
    if (!bien?.images?.length) {
      return 'assets/images/property-placeholder.jpg';
    }

    const image: any = bien.images[0];

    return typeof image === 'string'
      ? image
      : image?.url || 'assets/images/property-placeholder.jpg';
  }

    getImageUrl(url?: string): string {
     if (!url) {
    return './images/properties/penthouse1.jpg';
  }
  return url;
  }

}