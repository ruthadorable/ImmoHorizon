import { Component,inject} from '@angular/core';
import { BienService } from '../../../services/biens/bien.service';
import { Bien } from '../../../models/bien.model';
import { ActivatedRoute, Router, RouterOutlet, RouterStateSnapshot, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { Image } from '../../../models/image.model';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { BreadcrumbComponent } from '../../../shared/breadcrumb/breadcrumb.component';
import { finalize } from 'rxjs/operators';
import { FavoriteService } from '../../../services/favorite/favorite.service';
import { MatDialog } from '@angular/material/dialog';
import { AuthRequiredDialogComponent } from
  '../../../dialog/auth-required-dialog/auth-required-dialog.component';

@Component({
  selector: 'app-property-details',
  imports: [CommonModule, TranslateModule, MatIconModule, MatButtonModule, MatIconModule, DatePipe, BreadcrumbComponent],
  templateUrl: './property-details.component.html',
  styleUrl: './property-details.component.css'
})
export class PropertyDetailsComponent {

  public property!:Bien;
  public selectedImage!: Image;
  public adresse!:string;
  isSaved = false;
  isSavingFavorite = false;
  private favoriteIds = new Set<number>();
  private bienService=inject(BienService);
  private route=inject(ActivatedRoute);
  private router=inject(Router);
  private propertyId!:number;
  private translateService=inject(TranslateService);
  private favoriteService=inject(FavoriteService);
  private dialog=inject(MatDialog);
  



  ngOnInit(){
    this.propertyId = Number(
      this.route.snapshot.paramMap.get('id')
    );

     this.bienService.getPropertyById(this.propertyId).subscribe( (data)=>{
      this.property=data;
      this.adresse = `${data.rue} ${data.numero}, 
      ${data.code_postal} ${data.commune}`;
      console.log(data);
      if (this.property?.images?.length) {
      const primary = this.property.images.find(i => i.primary);
      this.selectedImage = primary ?? this.property.images[0];   
  }
    this.loadFavoriteStatus();
  })
  }
  navBack(){
    window.history.back();
  }

  getImageUrl(url?: string): string {
     if (!url) {
    return './images/properties/penthouse1.jpg';
  }
  return url;
  }
  

  selectImage(image: Image) {
  this.selectedImage = image;
}

nextImage() {

  if (!this.property?.images?.length) return;

  const index = this.property.images.findIndex(
    i => i.id === this.selectedImage.id
  );

  const next = (index + 1) % this.property.images.length;

  this.selectedImage = this.property.images[next];
}

previousImage() {

  if (!this.property?.images?.length) return;

  const index = this.property.images.findIndex(
    i => i.id === this.selectedImage.id
  );

  const previous =
    (index - 1 + this.property.images.length) %
    this.property.images.length;

  this.selectedImage = this.property.images[previous];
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

navToContact(){
  this.router.navigate(['/contact']);
}

navToDemandeVisite(){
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
