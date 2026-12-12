import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BienService } from '../../../services/biens/bien.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ActivatedRoute, Router } from '@angular/router';
import { Bien } from '../../../models/bien.model';
import { Image } from '../../../models/image.model';
import { TopToolbarComponent } from '../shared/top-toolbar/top-toolbar.component';
import { MatSidenavModule } from '@angular/material/sidenav';
import {MatChipsModule} from '@angular/material/chips';


@Component({
  selector: 'app-modifier-bien',
  imports: [ReactiveFormsModule, MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatMenuModule,
    MatDividerModule, MatFormFieldModule, MatSelectModule,
    MatSidenavModule,
    MatTooltipModule,
    MatInputModule,
    MatDatepickerModule,
    MatCheckboxModule,
    MatButtonModule,
    MatDividerModule,
    MatInputModule,
    MatChipsModule,
  TranslateModule],
  templateUrl: './modifier-bien.component.html',
  styleUrl: './modifier-bien.component.css'
})
export class ModifierBienComponent implements OnInit, OnDestroy {

  property: Bien | null = null;

  newImages: Image[] = [];
  deletedImages: number[] = [];
  selectedFiles: File[] = [];

  public selectedImage?: Image;
  public adresse = '';

  public isLoading = false;
  public isSaving = false;

  public etats = [
    'DISPONIBLE',
    'VENDU',
    'LOUE',
    'SOUS_OPTION',
    'EN_MAINTENANCE',
    'EN_FIN_DE_LOCATION',
    'ARCHIVE'
  ];

  public pebs = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'X'];

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private bienService = inject(BienService);

  private propertyId!: number;

  propertyForm = this.fb.group({
    title: this.fb.control<string | null>(null),
    description: this.fb.control<string | null>(null),
    type: this.fb.control<string | null>(null),
    typeDeBien: this.fb.control<string | null>(null),

    prix: this.fb.control<number | null>(null),
    superficie: this.fb.control<number | null>(null),
    chambres: this.fb.control<number | null>(null),
    salleDeBain: this.fb.control<number | null>(null),

    peb: this.fb.control<string | null>(null),
    energieTotale: this.fb.control<number | null>(null),
    energieSpecifique: this.fb.control<number | null>(null),
    emissionCO2: this.fb.control<number | null>(null),

    rue: this.fb.control<string | null>(null),
    numero: this.fb.control<number | null>(null),
    code_postal: this.fb.control<number | null>(null),
    commune: this.fb.control<string | null>(null),

    facades: this.fb.control<number | null>(null),
    annee_construction: this.fb.control<number | null>(null),

    disponibilite: this.fb.control<Date | null>(null),
    etat: this.fb.control<string | null>(null),
    etages: this.fb.control<number | null>(null),

    parking: this.fb.control<boolean | null>(null),
    garage: this.fb.control<boolean | null>(null),
    jardin: this.fb.control<boolean | null>(null),
    terrasse: this.fb.control<boolean | null>(null),
    cave: this.fb.control<boolean | null>(null),

    surfaceHabitable: this.fb.control<number | null>(null),
    surfaceJardinTerrasse: this.fb.control<number | null>(null),
    disponible: this.fb.control<boolean | null>(null)
  });

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      console.error('Invalid property ID');
      this.router.navigate(['/']);
      return;
    }

    this.propertyId = id;
    this.loadProperty();
  }

  loadProperty(): void {

    this.isLoading = true;

    this.bienService.getPropertyById(this.propertyId).subscribe({

      next: (data: Bien) => {

        if (!data) {
          console.error('Property not found');
          this.isLoading = false;
          return;
        }

        // Always initialize images to an array.
        this.property = {
          ...data,
          images: data.images ?? []
        };

        this.adresse = `${data.rue ?? ''} ${data.numero ?? ''},
          ${data.code_postal ?? ''} ${data.commune ?? ''}`;

        // Initialize form.
        this.propertyForm.patchValue(data);

        // Select primary image, or first available image.
        this.selectedImage =
          this.property?.images?.find(img => img.primary) ??
          this.property?.images?.[0];

        console.log('Loaded property:', this.property);
        console.log('Loaded images:', this.property.images);

        this.isLoading = false;
      },

      error: (error) => {

        console.error('Error loading property:', error);
        this.isLoading = false;

      }

    });
  }

  // ==========================================
  // IMAGE URL
  // ==========================================

  getImageUrl(imageKey?: string): string {

    if (!imageKey) {
      return './images/properties/penthouse1.jpg';
    }

    return `https://immohorizon-images.s3.us-east-1.amazonaws.com/${imageKey}`;
  }

  // ==========================================
  // UPDATE PROPERTY
  // ==========================================

 onSubmit(): void {
  if (this.isSaving) return;

  if (this.propertyForm.invalid) {
    this.propertyForm.markAllAsTouched();
    return;
  }

  if (!this.property) {
    console.error('Cannot update: property is not loaded');
    return;
  }

  // Extract actual File objects
  const files: File[] = this.newImages
    .map(image => image.file)
    .filter((file): file is File => file instanceof File);

  const updatedBien: Bien = {
    ...this.property,
    ...this.propertyForm.getRawValue(),
    images: [...(this.property.images ?? [])]
  };

  console.log('Updating property:', updatedBien);
  console.log('Files:', files.map(f => ({
    name: f.name,
    type: f.type,
    size: f.size
  })));
  console.log('Deleted image IDs:', this.deletedImages);

  this.isSaving = true;

  this.bienService.updateBien(
    this.propertyId,
    updatedBien,
    files,
    [...new Set(this.deletedImages)]
  ).subscribe({
    next: (response) => {
      console.log('Property updated successfully:', response);

      this.newImages.forEach(image => {
        if (image.url?.startsWith('blob:')) {
          URL.revokeObjectURL(image.url);
        }
      });

      this.newImages = [];
      this.selectedFiles = [];
      this.deletedImages = [];

      this.isSaving = false;

      // Navigate only after successful update
      this.router.navigate(['/']); // Replace with your property listing route
    },

    error: (error) => {
      console.error('Property update failed:', {
        status: error.status,
        message: error.message,
        body: error.error,
        headers: error.headers
      });

      if (error.status === 403) {
        console.error('403: Check JWT, user roles, and AWS proxy.');
      } else if (error.status === 413) {
        console.error('413: Request exceeds upload limit.');
      } else if (error.status === 415) {
        console.error('415: Unsupported multipart content type.');
      }

      this.isSaving = false;
    }
  });
}

  // ==========================================
  // IMAGE UPLOAD
  // ==========================================

  onImagesSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const files = Array.from(input.files);

    files.forEach(file => {

      if (!file.type.startsWith('image/')) {
        console.warn('Invalid image file:', file.name);
        return;
      }

      const previewUrl = URL.createObjectURL(file);

      const image = new Image(
        false,
        '',
        previewUrl
      );

      image.file = file;

      this.newImages.push(image);
      this.selectedFiles.push(file);

    });

    // Reset input to allow selecting the same file again.
    input.value = '';
  }

  // ==========================================
  // REMOVE NEW IMAGE
  // ==========================================

  removeNewImage(index: number): void {

    const image = this.newImages[index];

    if (!image) {
      return;
    }

    if (image.url?.startsWith('blob:')) {
      URL.revokeObjectURL(image.url);
    }

    this.newImages.splice(index, 1);

    if (image.file) {
      this.selectedFiles = this.selectedFiles.filter(
        file => file !== image.file
      );
    }

  }

  // ==========================================
  // DELETE EXISTING IMAGE
  // ==========================================

  removeImage(image: Image): void {

    if (!this.property) {
      return;
    }

    // Only add persisted image IDs.
    if (image.id && !this.deletedImages.includes(image.id)) {
      this.deletedImages.push(image.id);
    }

    // Remove image from local display.
    this.property.images = (this.property.images ?? []).filter(
      img => img !== image
    );

    // Update selected image.
    if (this.selectedImage === image) {

      this.selectedImage =
        this.property.images.find(img => img.primary) ??
        this.property.images[0];

    }

    console.log('Images marked for deletion:', this.deletedImages);
  }

  // ==========================================
  // SET PRIMARY IMAGE
  // ==========================================

  setPrimaryImage(selected: Image): void {

    if (!this.property) {
      return;
    }

    this.property.images = (this.property.images ?? []).map(image => ({
      ...image,
      primary: image.id === selected.id
    }));

    this.selectedImage = this.property.images.find(
      image => image.id === selected.id
    );

    console.log('Primary image selected:', this.selectedImage);
  }

  // ==========================================
  // SAVE IMAGES
  // ==========================================

  saveImages(): void {

    if (!this.property) {
      console.error('Property not loaded');
      return;
    }

    // Use the same backend update endpoint as the property form.
    // This sends new files, deleted image IDs and image metadata.
    this.onSubmit();
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  navBack(): void {
    window.history.back();
  }

  // ==========================================
  // CLEANUP
  // ==========================================

  ngOnDestroy(): void {

    this.newImages.forEach(image => {

      if (image.url?.startsWith('blob:')) {
        URL.revokeObjectURL(image.url);
      }

    });

  }

}