import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Bien } from '../../../models/bien.model';
import { switchMap,forkJoin,map,of,catchError, finalize} from 'rxjs';
import { BienService } from '../../../services/biens/bien.service';
import { FavoriteService } from '../../../services/favorite/favorite.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-saved-properties',
  imports: [CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule,],
  templateUrl: './saved-properties.component.html',
  styleUrl: './saved-properties.component.css'
})
export class SavedPropertiesComponent implements OnInit {

  private biensService = inject(BienService);
  private favoriteService = inject(FavoriteService);
  private router = inject(Router);

  savedProperties: Bien[] = [];

  searchText = '';

  isLoading = false;
  hasError = false;

  ngOnInit(): void {
    this.loadSavedProperties();
  }

  /**
   * Load the authenticated user's saved properties.
   */
  loadSavedProperties(): void {

    this.isLoading = true;
    this.hasError = false;

    this.favoriteService.getFavorites().pipe(

      switchMap((ids: number[]) => {

        if (!ids?.length) {
          return of([]);
        }

        return forkJoin(
          ids.map(id =>
            this.biensService.getPropertyById(id).pipe(
              catchError(error => {
                console.error(`Error loading property ${id}:`, error);
                return of(null);
              })
            )
          )
        );
      }),

      map(properties =>
        properties.filter(
          (property): property is Bien => property !== null
        )
      ),

      finalize(() => {
        this.isLoading = false;
      })

    ).subscribe({

      next: properties => {
        this.savedProperties = properties;
        console.log('Saved properties:', properties);
      },

      error: error => {
        console.error('Error loading saved properties:', error);
        this.hasError = true;
      }
    });
  }

  /**
   * Filter saved properties.
   */
  get filteredProperties(): Bien[] {

    const query = this.searchText.trim().toLowerCase();

    if (!query) {
      return this.savedProperties;
    }

    return this.savedProperties.filter(bien => {

      const property = bien as any;

      const searchableText = [
        property.titre,
        property.title,
        property.nom,
        property.typeDeBien,
        property.rue,
        property.numero,
        property.commune,
        property.ville
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });
  }

  /**
   * Get property title.
   */
  getBienTitle(bien: Bien): string {

    const property = bien as any;

    return property.titre
      || property.title
      || property.nom
      || 'Property';
  }

  /**
   * Get property price.
   */
  getBienPrice(bien: Bien): number | null {

    const property = bien as any;

    const price = property.prix
      ?? property.prixVente
      ?? property.loyer;

    return price != null ? Number(price) : null;
  }

  /**
   * Get property type.
   */
  getBienType(bien: Bien): string {

    const property = bien as any;

    return property.typeDeBien || 'PROPERTY';
  }

  /**
   * Get property address.
   */
  getBienAddress(bien: Bien): string {

    return [
      bien.rue,
      bien.numero,
      bien.commune
    ].filter(Boolean).join(', ') || 'Address unavailable';
  }

  /**
   * Get the first property image.
   */
  getBienImage(bien: Bien): string {

    const image: any = bien.images?.[0];

    if (!image) {
      return 'assets/images/property-placeholder.jpg';
    }

    return typeof image === 'string'
      ? image
      : image.url || 'assets/images/property-placeholder.jpg';
  }

  /**
   * Remove property from favorites.
   */
  removeFavorite(event: MouseEvent, bien: Bien): void {

    event.stopPropagation();

    if (bien.idBien == null) {
      return;
    }

    this.favoriteService.removeFavorite(bien.idBien).subscribe({

      next: () => {
        this.savedProperties = this.savedProperties.filter(
          property => property.idBien !== bien.idBien
        );
      },

      error: error => {
        console.error('Error removing favorite:', error);
      }
    });
  }

  /**
   * Open property details.
   */
  openProperty(bien: Bien): void {

    if (bien.idBien == null) {
      return;
    }

    this.router.navigate(['/property', bien.idBien]);
  }

  /**
   * Retry loading favorites.
   */
  retry(): void {
    this.loadSavedProperties();
  }

}