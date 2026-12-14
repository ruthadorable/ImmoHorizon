
import { Component, inject } from '@angular/core';
import { BienService } from '../../../services/biens/bien.service';
import { Bien } from '../../../models/bien.model';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { Image } from '../../../models/image.model';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule, DatePipe } from '@angular/common';
import { BreadcrumbComponent } from '../../../shared/breadcrumb/breadcrumb.component';
import { finalize } from 'rxjs/operators';
import { FavoriteService } from '../../../services/favorite/favorite.service';
import { MatDialog } from '@angular/material/dialog';
import { AuthRequiredDialogComponent } from
  '../../../dialog/auth-required-dialog/auth-required-dialog.component';
import { AuthService } from '../../../services/auth/auth.service';
import { AccessDeniedDialogComponent } from '../../../dialog/access-denied-dialog/access-denied-dialog.component';
import { LoginService } from '../../../services/auth/login/login.service';

@Component({
  selector: 'app-property-details',
  imports: [
    CommonModule,
    TranslateModule,
    MatIconModule,
    MatButtonModule,
    DatePipe,
    BreadcrumbComponent
  ],
  templateUrl: './property-details.component.html',
  styleUrl: './property-details.component.css'
})
export class PropertyDetailsComponent {

  public property: Bien | null = null;
  public selectedImage: Image | null = null;
  public adresse = '';

  isSaved = false;
  isSavingFavorite = false;

  private favoriteIds = new Set<number>();

  private bienService = inject(BienService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private favoriteService = inject(FavoriteService);
  private dialog = inject(MatDialog);
  private authService = inject(AuthService);
  private loginService = inject(LoginService);

  private propertyId!: number;

  defaultImage = './images/properties/penthouse1.jpg';

  ngOnInit(): void {

    this.propertyId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.bienService.getPropertyById(this.propertyId).subscribe({

      next: (data) => {

        if (!data) {
          this.property = null;
          return;
        }

        this.property = data;

        this.adresse = `${data.rue ?? ''} ${data.numero ?? ''}, ${data.code_postal ?? ''} ${data.commune ?? ''}`.trim();

        if (this.property.images?.length) {

          const primary = this.property.images.find(
            image => image.primary
          );

          this.selectedImage = primary ?? this.property.images[0];

        } else {

          this.selectedImage = null;

        }

      },

      error: (err) => {
        console.error('Error loading property:', err);
        this.property = null;
      }

    });

  }

  navBack(): void {
    window.history.back();
  }

  // Retrieve image directly from the database URL attribute
  getImageUrl(image: Image | null | undefined): string {

    return image?.url?.trim() || this.defaultImage;

  }

  // Fallback when an image cannot be loaded
  onImageError(event: Event): void {

    const img = event.target as HTMLImageElement;

    img.onerror = null;
    img.src = this.defaultImage;

  }

  selectImage(image: Image): void {
    this.selectedImage = image;
  }

  nextImage(): void {

    if (!this.property?.images?.length) return;

    const index = this.property.images.findIndex(
      image => image.id === this.selectedImage?.id
    );

    const next = (index + 1) % this.property.images.length;

    this.selectedImage = this.property.images[next];

  }

  previousImage(): void {

    if (!this.property?.images?.length) return;

    const index = this.property.images.findIndex(
      image => image.id === this.selectedImage?.id
    );

    const previous =
      (index - 1 + this.property.images.length) %
      this.property.images.length;

    this.selectedImage = this.property.images[previous];

  }

  isRecent(): boolean {

    if (!this.property?.disponibilite) {
      return false;
    }

    const disponibilite = new Date(this.property.disponibilite);
    const threeMonthAgo = new Date();

    threeMonthAgo.setMonth(threeMonthAgo.getMonth() - 3);

    return disponibilite >= threeMonthAgo;

  }

  navToContact(): void {
    this.router.navigate(['/contact']);
  }

  navToDemandeVisite(): void {

    if (!this.loginService.isAuthenticated()) {

      this.dialog.open(AuthRequiredDialogComponent, {
        width: '400px',
        disableClose: true
      });

      return;
    }

    const role = this.loginService.role();

    if (role !== 'CLIENT') {

      this.dialog.open(AccessDeniedDialogComponent, {
        width: '450px',
        maxWidth: '95vw',
        autoFocus: false,
        disableClose: false,
        panelClass: 'custom-dialog-container'
      });
      return;
    }

    this.router.navigate(['/visite', this.propertyId]);

  }

  loadFavoriteStatus(): void {

    this.favoriteService.getFavorites().subscribe({

      next: (ids: number[]) => {

        this.favoriteIds = new Set(ids);

        if (this.property?.idBien) {

          this.isSaved = this.favoriteIds.has(
            Number(this.property.idBien)
          );

        }

      },

      error: error => {
        console.error('Unable to retrieve favorites:', error);
      }

    });

  }

  toggleSavedProperty(): void {

    const bienId = Number(this.property?.idBien);

    if (!bienId || this.isSavingFavorite) {
      return;
    }

    this.isSavingFavorite = true;

    const request$ = this.isSaved
      ? this.favoriteService.removeFavorite(bienId)
      : this.favoriteService.saveFavorite(bienId);

    request$
      .pipe(
        finalize(() => {
          this.isSavingFavorite = false;
        })
      )
      .subscribe({

        next: () => {

          this.isSaved = !this.isSaved;

          if (this.isSaved) {
            this.favoriteIds.add(bienId);
          } else {
            this.favoriteIds.delete(bienId);
          }

        },

        error: error => {
          console.error('Unable to update favorite:', error);
        }

      });

  }

  removeFavorite(bienId: number): void {

    this.favoriteService.removeFavorite(bienId).subscribe({

      next: () => {
        this.favoriteIds.delete(bienId);
        console.log('Favorite removed successfully.');
      },

      error: error => {
        console.error('Error removing favorite:', error);
      }

    });

  }

}
