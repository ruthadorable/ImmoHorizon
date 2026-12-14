import { Component,inject } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { Input } from '@angular/core';
import { Bien } from '../../../models/bien.model';
import { Router } from '@angular/router';
import {CommonModule, CurrencyPipe}  from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FavoriteService } from '../../../services/favorite/favorite.service';




@Component({
  selector: 'app-property-card',
  imports: [CommonModule,MatCardModule,MatButton, MatButtonModule,MatIcon,TranslateModule],
  templateUrl: './property-card.component.html',
  styleUrl: './property-card.component.css'
})
export class PropertyCardComponent {

  @Input()
  property! : Bien;
  router=inject(Router);
  private favoriteService=inject(FavoriteService);

  getImageUrl(url?: string): string {
     if (!url) {
    return './images/properties/penthouse1.jpg';
  }
  return url;
  }

saveToFavorites(id: number): void {
  console.log('Adding property to favorites. Property ID:', id);

  this.favoriteService.saveFavorite(id).subscribe({
    next: (response) => {
      console.log('Property successfully added to favorites:', response);
    },
    error: (error) => {
      console.error('Error adding property to favorites:', error);

      if (error.status === 401 || error.status === 403) {
        console.error('Authentication or authorization error.');
      } else if (error.status === 404) {
        console.error('Property not found.');
      } else {
        console.error('Unexpected server error:', error.message);
      }
    },
    complete: () => {
      console.log('Save favorite request completed.');
    }
  });
}
navigateToProperty(id: number) {
  console.log("Property id :"+id)
  this.router.navigate(['/property',id]);
}
isRecent(){
  if (!this.property?.disponibilite) {
    return false;
  }

  const disponibilite = new Date(this.property.disponibilite);
  const threeMonthAgo = new Date();

  threeMonthAgo.setMonth(threeMonthAgo.getMonth() - 3);

  return disponibilite >= threeMonthAgo
}
 ;
}
