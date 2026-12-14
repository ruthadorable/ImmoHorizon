import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Bien } from '../../../models/bien.model';
import { VisitResponse } from '../../../models/visit-response.model';
import { ReservationService } from '../../../services/reservation/reservation.service';
import { BienService } from '../../../services/biens/bien.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CandidaterBienComponent } from '../../../dialog/candidater-bien/candidater-bien.component';

@Component({
  selector: 'app-visit-details',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    TranslateModule
  ],
  templateUrl: './visit-details.component.html',
  styleUrl: './visit-details.component.css'
})
export class VisitDetailsComponent implements OnInit {
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  visit: VisitResponse | null = null;
  bien: Bien | null = null;

  loading = true;
  error = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reservationService: ReservationService,
    private biensService: BienService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.error = true;
      this.loading = false;
      return;
    }

    this.reservationService.getMesVisites().subscribe({
      next: (visites: VisitResponse[]) => {
        this.visit = visites.find(v => v.id === id) ?? null;

        if (!this.visit) {
          this.error = true;
          this.loading = false;
          return;
        }

        this.loadProperty(this.visit.bienId);
      },
      error: (err) => {
        console.error('Error loading visit:', err);
        this.error = true;
        this.loading = false;
      }
    });
  }

  private loadProperty(bienId: number): void {
    this.biensService.getPropertyById(bienId).subscribe({
      next: (bien) => {
        this.bien = bien;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading property:', err);
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/profile'], {
      queryParams: { tab: 'visits' }
    });
  }


submitCandidacy(): void {

  if (!this.visit || this.visit.statut !== 'EFFECTUEE') {
    return;
  }

  if (!this.visit.bienId) {
    this.snackBar.open(
      'Property information is unavailable.',
      'Close',
      { duration: 3000 }
    );
    return;
  }

  const dialogRef = this.dialog.open(
    CandidaterBienComponent,
    {
      width: '650px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      disableClose: true,
      autoFocus: false,
      panelClass: 'candidature-dialog-panel',
      data: {
        bienId: this.visit.bienId,
        titre: this.bien?.title,
        typeDeBien: this.bien?.typeDeBien
      }
    }
  );

  dialogRef.afterClosed().subscribe(result => {

    if (result?.submitted) {

      this.snackBar.open(
        'Your application has been submitted successfully!',
        'Close',
        { duration: 4000 }
      );

    }

  });
}
}