
import {
  Component,
  inject,
  Inject,
  effect,
  OnInit
} from '@angular/core';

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
import { MatDividerModule } from '@angular/material/divider';

import { BienService } from '../../services/biens/bien.service';
import { Bien } from '../../models/bien.model';
import { ReservationService } from '../../services/reservation/reservation.service';
import { LoginService } from '../../services/auth/login/login.service';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface DemandeVisiteDialogData {
  idBien: number;
  dateVisite: Date;
  heureVisite: string;
}

@Component({
  selector: 'app-visit-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatInputModule,
    MatDividerModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule,
    MatOptionModule,
    MatRadioModule
  ],
  templateUrl: './visit-form-dialog.component.html',
  styleUrl: './visit-form-dialog.component.css'
})
export class VisitFormDialogComponent implements OnInit {
  private snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);
  private readonly loginService = inject(LoginService);

  private readonly bienService = inject(BienService);
  private readonly reservationService = inject(ReservationService);

  readonly user = this.loginService.user;

  demandeForm: FormGroup;

  etape = 1;

  fichiers: File[] = [];

  erreurFichier: string | null = null;

  bien: Bien | null = null;

  isSubmitting = false;

  erreurReservation: string | null = null;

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

  agent = {
    nom: 'Dupont',
    prenom: 'Emilie',
    email: 'emilie.dupont@immo-horizon.be'
  };

  constructor(
    private readonly dialogRef: MatDialogRef<VisitFormDialogComponent>,

    @Inject(MAT_DIALOG_DATA)
    public data: DemandeVisiteDialogData
  ) {

    this.demandeForm = this.fb.group({

      // Authenticated user ID
      candidatId: [null, Validators.required],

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

    // Synchronize the form with the authenticated user.
    effect(() => {

      const currentUser = this.user();

      if (!currentUser) {
        return;
      }

      this.demandeForm.patchValue({

        candidatId: currentUser.idUser,

        prenom: currentUser.prenom ?? '',

        nom: currentUser.nom ?? '',

        email: currentUser.email ?? '',

        telephone: currentUser.noGSM ?? ''

      });

    });

  }

  ngOnInit(): void {
    this.chargerBien();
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

      const existe = this.fichiers.some(
        f =>
          f.name === fichier.name &&
          f.size === fichier.size
      );

      if (!existe) {
        this.fichiers.push(fichier);
      }

    }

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

    // Retrieve authenticated user.
    const currentUser = this.user();

    if (!currentUser) {

      this.erreurReservation =
        'Vous devez être connecté pour effectuer une réservation.';

      return;
    }

    // Verify authenticated user ID.
    if (currentUser.idUser == null) {

      this.erreurReservation =
        'Impossible de récupérer votre identifiant utilisateur.';

      return;
    }

    // Use profile telephone when available.
    const telephone =
      currentUser.noGSM?.trim() ||
      this.demandeForm.get('telephone')?.value?.trim() ||
      '';

    if (!telephone) {

      this.demandeForm.get('telephone')?.setErrors({
        required: true
      });

      this.demandeForm.get('telephone')?.markAsTouched();

      this.erreurReservation =
        'Veuillez renseigner votre numéro de téléphone.';

      return;
    }

    this.isSubmitting = true;
    this.erreurReservation = null;

    // Extract visit time.
    const [heureDebut, heureFin] = this.data.heureVisite
      .split(' - ')
      .map(time => time.trim());

    // Build reservation payload.
    const resultat = {

      ...this.demandeForm.getRawValue(),

      // Authenticated user identity.
      candidatId: currentUser.idUser,

      prenom: currentUser.prenom ?? '',
      nom: currentUser.nom ?? '',
      email: currentUser.email ?? '',

      telephone,

      // Property and visit information.
      idBien: this.data.idBien,
      dateVisite: this.data.dateVisite,
      heureDebut,
      heureFin

    };

    console.log(
      'Données de réservation :',
      resultat
    );

    this.reservationService
      .creerReservation(resultat, this.fichiers)
      .subscribe({

        next: (response) => {

          console.log(
            'Réservation créée avec succès',
            response
          );
           if (response) {

            this.snackBar.open(
              'Your application has been submitted successfully!',
              'Close',
              { duration: 4000 }
            );

          }
          this.isSubmitting = false;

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
            error?.error?.errors?.telephone?.[0] ||
            'Une erreur est survenue lors de la création de votre réservation. Veuillez réessayer.';

        }

      });

  }

}
