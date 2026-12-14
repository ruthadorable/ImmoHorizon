import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CandidatureService } from '../../services/candidature/candidature.service';
import { TranslateModule } from '@ngx-translate/core';
import { LoginService } from '../../services/auth/login/login.service';
export interface CandidatureDialogData {
  bienId: number;
  titre?: string;
  typeDeBien?: string;
}
@Component({
  selector: 'app-candidater-bien',
  imports: [CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule],
  templateUrl: './candidater-bien.component.html',
  styleUrl: './candidater-bien.component.css'
})
export class CandidaterBienComponent {

  private fb = inject(FormBuilder);
  private candidatureService = inject(CandidatureService);
  private loginService = inject(LoginService);

  private dialogRef = inject(
    MatDialogRef<CandidaterBienComponent>
  );

  data = inject<CandidatureDialogData>(MAT_DIALOG_DATA);

  isSubmitting = false;
  errorMessage = '';
  selectedFiles: File[] = [];

  candidatureForm = this.fb.group({
    telephone: ['', [
      Validators.required,
      Validators.pattern(/^[+]?[0-9\s./()-]{8,20}$/)
    ]],

    situationProfessionnelle: ['', Validators.required],

    revenusMensuels: [null as number | null, [
      Validators.required,
      Validators.min(0)
    ]],

    nombreOccupants: [1, [
      Validators.required,
      Validators.min(1)
    ]],

    dateEntreeSouhaitee: ['', Validators.required],

    message: ['', [
      Validators.required,
      Validators.minLength(20),
      Validators.maxLength(1500)
    ]]
  });

  private userEffect = effect(() => {
    const currentUser = this.loginService.user();

    if (currentUser) {
      this.candidatureForm.patchValue({
        telephone: currentUser.noGSM ?? ''
      });
    }
  });

  get f() {
    return this.candidatureForm.controls;
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    const files = Array.from(input.files);

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png'
    ];

    const validFiles = files.filter(file =>
      allowedTypes.includes(file.type) &&
      file.size <= 5 * 1024 * 1024
    );

    if (validFiles.length !== files.length) {
      this.errorMessage =
        'Only PDF, JPG and PNG files up to 5 MB are accepted.';
    } else {
      this.errorMessage = '';
    }

    this.selectedFiles = [
      ...this.selectedFiles,
      ...validFiles
    ];
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.selectedFiles = [...this.selectedFiles];
  }

  submitCandidature(): void {

    this.candidatureForm.markAllAsTouched();

    if (this.candidatureForm.invalid) {
      return;
    }

    if (this.selectedFiles.length === 0) {
      this.errorMessage =
        'Please attach at least one supporting document.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const formData = new FormData();

    formData.append('bienId', String(this.data.bienId));

    const values = this.candidatureForm.getRawValue();

    formData.append('telephone', values.telephone!);
    formData.append(
      'situationProfessionnelle',
      values.situationProfessionnelle!
    );
    formData.append(
      'revenusMensuels',
      String(values.revenusMensuels)
    );
    formData.append(
      'nombreOccupants',
      String(values.nombreOccupants)
    );
    formData.append(
      'dateEntreeSouhaitee',
      values.dateEntreeSouhaitee!
    );
    formData.append('message', values.message!);

    this.selectedFiles.forEach(file => {
      formData.append('documents', file, file.name);
    });

    this.candidatureService.createCandidature(formData)
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;

          this.dialogRef.close({
            submitted: true,
            candidature: response
          });
        },

        error: (error) => {
          this.isSubmitting = false;

          console.error(
            'Error submitting candidature:',
            error
          );

          this.errorMessage =
            error.error?.message ||
            'Unable to submit your application. Please try again.';
        }
      });
  }

  closeDialog(): void {
    if (!this.isSubmitting) {
      this.dialogRef.close();
    }
  }
}