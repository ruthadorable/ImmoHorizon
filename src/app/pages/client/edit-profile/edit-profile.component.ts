
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { UserService } from '../../../services/user/user.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.css'
})
export class EditProfileComponent implements OnInit {

  private userService = inject(UserService);
  private router = inject(Router);

  user: User = {};

  loading = false;
  saving = false;
  hasError = false;
  successMessage = '';
  errorMessage = '';

    readonly defaultAvatar = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=85';

  ngOnInit(): void {
    this.loadUser();
  }

  private loadUser(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.errorMessage = 'You must be logged in to edit your profile.';
      return;
    }

    try {
      const parsedUser: User = JSON.parse(storedUser);

      if (!parsedUser.idUser) {
        this.errorMessage = 'User ID not found.';
        return;
      }

      this.loading = true;

      this.userService.getUserById(
        parsedUser.idUser,
        parsedUser
      ).subscribe({
        next: (data: User) => {
          this.user = {
            ...data,
            avatar: data.avatar || this.defaultAvatar
          };

          this.loading = false;

          console.log('User profile loaded:', this.user);
        },
        error: error => {
          console.error('Error loading user profile:', error);
          this.errorMessage = 'Unable to load your profile.';
          this.loading = false;
        }
      });

    } catch (error) {
      console.error('Error parsing stored user:', error);
      this.errorMessage = 'Unable to retrieve your account information.';
    }
  }

  saveProfile(): void {
    if (!this.user.idUser) {
      this.errorMessage = 'User ID is missing.';
      return;
    }

    if (!this.user.nom?.trim() ||
        !this.user.prenom?.trim() ||
        !this.user.email?.trim()) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    this.saving = true;
    this.hasError = false;
    this.successMessage = '';
    this.errorMessage = '';

    // Do not send password or roles through this profile form.
    const payload: User = {
      idUser: this.user.idUser,
      nom: this.user.nom.trim(),
      prenom: this.user.prenom.trim(),
      email: this.user.email.trim(),
      noGSM: this.user.noGSM,
      location: this.user.location,
      description: this.user.description,
      avatar: this.user.avatar
    };

    console.log('Updating user profile:', payload);

    this.userService.updateUser(this.user.idUser, payload).subscribe({
      next: (updatedUser: User) => {

        this.user = {
          ...this.user,
          ...updatedUser
        };

        // Keep the updated profile in localStorage.
        const storedUser = localStorage.getItem('user');

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);

          localStorage.setItem('user', JSON.stringify({
            ...parsedUser,
            ...updatedUser
          }));
        }

        this.successMessage = 'Your profile has been updated successfully.';
        this.saving = false;

        console.log('Profile successfully updated:', updatedUser);
      },

      error: error => {
        console.error('Error updating profile:', error);

        this.errorMessage =
          error.error?.message ||
          'An error occurred while updating your profile.';

        this.hasError = true;
        this.saving = false;
      }
    });
  }

  onAvatarError(): void {
    this.user.avatar = this.defaultAvatar;
  }

  goBack(): void {
    this.router.navigate(['/profile']);
  }
}
