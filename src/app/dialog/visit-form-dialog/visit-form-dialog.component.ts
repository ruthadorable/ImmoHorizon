
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionModule } from '@angular/material/core';
import { DemandeVisiteComponent } from '../../pages/demande-visite/demande-visite.component';
import { MatDividerModule } from '@angular/material/divider';
import { BienService } from '../../services/biens/bien.service';
import { Bien } from '../../models/bien.model';
import { ReservationService } from '../../services/reservation/reservation.service';
import { UserService } from '../../services/user/user.service';

export interface DemandeVisiteDialogData {
  idBien: number;
  dateVisite: Date;
  heureVisite: string;
}

@Component({
  selector: 'app-visit-form-dialog',
  imports: [CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatInputModule,
    MatDividerModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,MatSelectModule, MatCheckboxModule,
    MatCheckboxModule, MatIconModule,MatOptionModule,MatButtonModule,MatFormFieldModule,MatRadioModule,MatInputModule],
  templateUrl: './visit-form-dialog.component.html',
  styleUrl: './visit-form-dialog.component.css'
})
export class VisitFormDialogComponent {
     demandeForm!: FormGroup;

  etape = 1;

  fichiers: File[] = [];

  erreurFichier: string | null = null;

  bien: Bien | null = null;

  isSubmitting = false;

  erreurReservation: string | null = null;

  agent = {
    nom: 'Dupont',
    prenom: 'Emilie',
    email: 'emilie.dupont@immo-horizon.be'
  };

  readonly tailleMaxFichier = 5 * 1024 * 1024;

  readonly formatsAutorises = [
    'pdf',
    'doc',
    'docx',
    'txt',
    'jpg',
    'jpeg',
    'png'
  ];

  constructor(
    private fb: FormBuilder,

    private dialogRef: MatDialogRef<VisitFormDialogComponent>,

    @Inject(MAT_DIALOG_DATA)
    public data: DemandeVisiteDialogData,

    private bienService: BienService,

    private reservationService: ReservationService,

    private userService: UserService
  ) {

    // Initialize the form AFTER FormBuilder injection
    this.demandeForm = this.fb.group({

      titre: ['', Validators.required],

      prenom: ['', Validators.required],

      nom: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      telephone: ['', Validators.required],

      dateEntree: [null, Validators.required],

      occupants: [1, [
        Validators.required,
        Validators.min(1)
      ]],

      enfants: [null],

      animaux: [null],

      revenuSuffisant: [null],

      garant: [null],

      commentaires: ['']

    });

  }

  ngOnInit(): void {

    this.chargerBien();

    this.chargerUtilisateur();

  }

  // =====================================================
  // LOAD PROPERTY
  // =====================================================

  chargerBien(): void {

    this.bienService
      .getPropertyById(this.data.idBien)
      .subscribe({

        next: (bien) => {
          this.bien = bien;
        },

        error: (error) => {
          console.error(
            'Erreur lors du chargement du bien',
            error
          );
        }

      });

  }

  // =====================================================
  // LOAD CURRENT USER
  // =====================================================

  chargerUtilisateur(): void {

    this.userService.getUser().subscribe({

      next: (users) => {

        if (users && users.length > 0) {

          const currentUser = users[0];

          this.demandeForm.patchValue({

            prenom: currentUser.prenom,

            nom: currentUser.nom,

            email: currentUser.email,

            telephone: currentUser.noGSM

          });

        }

      },

      error: (error) => {

        console.error(
          'Erreur lors du chargement de l’utilisateur',
          error
        );

      }

    });

  }

  // =====================================================
  // FILE UPLOAD
  // =====================================================

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const fichiersSelectionnes = Array.from(input.files);

    this.erreurFichier = null;

    for (const fichier of fichiersSelectionnes) {

      const extension = fichier.name
        .split('.')
        .pop()
        ?.toLowerCase();

      if (
        !extension ||
        !this.formatsAutorises.includes(extension)
      ) {

        this.erreurFichier =
          `Le fichier ${fichier.name} possède un format non autorisé.`;

        continue;

      }

      if (fichier.size > this.tailleMaxFichier) {

        this.erreurFichier =
          `Le fichier ${fichier.name} dépasse la taille maximale de 5 Mo.`;

        continue;

      }

      // Avoid duplicate files
      const existe = this.fichiers.some(
        f =>
          f.name === fichier.name &&
          f.size === fichier.size
      );

      if (!existe) {
        this.fichiers.push(fichier);
      }

    }

    // Allow selecting the same file again
    input.value = '';

  }

  supprimerFichier(index: number): void {

    this.fichiers.splice(index, 1);

  }

  // =====================================================
  // FORM NAVIGATION
  // =====================================================

  suivant(): void {

    this.demandeForm.markAllAsTouched();

    if (this.demandeForm.invalid) {

      console.log(
        'Formulaire invalide, veuillez corriger les erreurs.'
      );

      return;

    }

    this.etape++;

  }

  retour(): void {

    if (this.etape > 1) {
      this.etape--;
    }

  }

  fermer(): void {

    if (!this.isSubmitting) {
      this.dialogRef.close();
    }

  }

  champInvalide(nomChamp: string): boolean {

    const champ = this.demandeForm.get(nomChamp);

    return !!champ &&
      champ.invalid &&
      (champ.touched || champ.dirty);

  }

  // =====================================================
  // CONFIRM RESERVATION
  // =====================================================

  confirmerReservation(): void {

    if (this.isSubmitting) {
      return;
    }

    this.demandeForm.markAllAsTouched();

    if (this.demandeForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    this.erreurReservation = null;

    // Extract start and end times
    const [heureDebut, heureFin] = this.data.heureVisite
      .split(' - ')
      .map(time => time.trim());

    // Prepare reservation data
    const resultat = {

      ...this.demandeForm.getRawValue(),

      idBien: this.data.idBien,

      dateVisite: this.data.dateVisite,

      heureDebut,

      heureFin

    };

    console.log(
      'Données de réservation :',
      resultat
    );

    // Send reservation to backend
    this.reservationService
      .creerReservation(resultat, this.fichiers)
      .subscribe({

        next: (response) => {

          console.log(
            'Réservation créée avec succès',
            response
          );

          this.isSubmitting = false;

          // Close only AFTER successful backend response
          this.dialogRef.close({

            success: true,

            ...resultat,

            documents: this.fichiers

          });

        },

        error: (error) => {

          console.error(
            'Erreur lors de la réservation',
            error
          );

          this.isSubmitting = false;

          this.erreurReservation =
            error?.error?.message ||
            'Une erreur est survenue lors de la création de votre réservation. Veuillez réessayer.';

        }

      });

  }

}
