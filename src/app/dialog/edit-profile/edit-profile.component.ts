
import { Component, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { UserService } from '../../services/user/user.service';
import { User } from '../../models/user.model';
import { MatCheckboxModule } from '@angular/material/checkbox';

export interface ProfileDialogData {
  idUser: number;
  nom: string;
  prenom: string;
  email: string;
  noGsm?: string;
  photoUrl?: string;
}
@Component({
  selector: 'app-edit-profile',
  imports: [CommonModule,
    FormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.css'
})
export class EditProfileComponent {
  private dialogRef = inject(MatDialogRef<EditProfileComponent>);
  public data = inject<User>(MAT_DIALOG_DATA);

  profileForm: FormGroup;

  selectedFile: File | null = null;
  previewImage: string | null = null;

  isLoading = false;
  showDeactivateConfirmation = false;
  confirmationText = '';

  constructor(
    private fb: FormBuilder,
    private userService: UserService
  ) {

    this.profileForm = this.fb.group({
      nom: [this.data.nom, Validators.required],
      prenom: [this.data.prenom, Validators.required],
      email: [
        { value: this.data.email, disabled: true },
        [Validators.required, Validators.email]
      ],
      noGsm: [this.data.noGSM || '']
    });

    this.previewImage = this.data.avatar || null;
  }

  // Change profile photo
  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must not exceed 5 MB.');
      return;
    }

    this.selectedFile = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.previewImage = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  // Save profile
  saveProfile(): void {

    if (this.profileForm.invalid || this.isLoading) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formData = new FormData();

    formData.append(
      'nom',
      this.profileForm.get('nom')?.value
    );

    formData.append(
      'prenom',
      this.profileForm.get('prenom')?.value
    );

    formData.append(
      'noGsm',
      this.profileForm.get('noGsm')?.value || ''
    );

    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.userService.updateUser(this.data.idUser!, formData)
      .subscribe({
        next: (updatedUser) => {
          this.isLoading = false;

          this.dialogRef.close({
            updated: true,
            user: updatedUser
          });
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Profile update failed:', error);
          alert('Unable to update your profile.');
        }
      });
  }

  // Show deactivation confirmation
  openDeactivateConfirmation(): void {
    this.showDeactivateConfirmation = true;
    this.confirmationText = '';
  }

  // Cancel deactivation
  cancelDeactivation(): void {
    this.showDeactivateConfirmation = false;
    this.confirmationText = '';
  }

  // Deactivate account
  deactivateAccount(): void {

    if (this.confirmationText !== 'DESACTIVER' || this.isLoading) {
      return;
    }

    this.isLoading = true;

    this.userService.deactivateAccount().subscribe({
      next: () => {

        this.isLoading = false;

        this.dialogRef.close({
          deactivated: true
        });

      },
      error: (error) => {

        this.isLoading = false;

        console.error('Account deactivation failed:', error);

        alert('Unable to deactivate your account. Please try again.');
      }
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

}
