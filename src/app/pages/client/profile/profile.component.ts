
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute,RouterOutlet } from '@angular/router';

import { UserService } from '../../../services/user/user.service';
import { User } from '../../../models/user.model';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { EditProfileComponent } from '../../../dialog/edit-profile/edit-profile.component';

@Component({
  selector: 'app-profile',
  standalone: true,
    imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule,
    RouterOutlet
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  private userService = inject(UserService);

  public router = inject(Router);
  private route = inject(ActivatedRoute);
  private dialog = inject(MatDialog);

  user?: User;

  readonly defaultAvatar = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=85';

  notificationCount = 3;
  searchText = '';

  ngOnInit(): void {
    this.loadUser();
  }

  private loadUser(): void {

    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      console.error('No authenticated user found.');
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const userId = parsedUser.idUser;

      if (userId == null) {
        console.error('User ID not found.');
        return;
      }

      this.userService.getUserById(userId, parsedUser).subscribe({

        next: (data: User) => {

          this.user = {
            ...data,
            location: data.location || 'Belgium',
            memberSince: data.memberSince || 'Member',
            description: data.description || '',
            avatar: data.avatar || this.defaultAvatar
          };

          console.log('Profile loaded:', this.user);
          console.log('User avatar:', this.user.avatar);
        },

        error: error => {
          console.error('Error loading profile:', error);
        }

      });

    } catch (error) {
      console.error('Could not parse stored user:', error);
    }
  }

  goToSavedProperties(): void {
    this.router.navigate(['saved'], { relativeTo: this.route });
  }

  goToVisits(): void {
    this.router.navigate(['visits'], { relativeTo: this.route });
  }

  goToCandidacies(): void {
    this.router.navigate(['candidacies'], { relativeTo: this.route });
  }

  goToMessages(): void {
    this.router.navigate(['messages'], { relativeTo: this.route });
  }

  openVisit(visitId: number): void {
    this.router.navigate(['visits', visitId], {
      relativeTo: this.route
    });
  }

  openCandidacy(candidacyId: number): void {
    this.router.navigate(['candidacies', candidacyId], {
      relativeTo: this.route
    });
  }

editProfile(): void {
  const dialogRef = this.dialog.open(EditProfileComponent, {
    width: '850px',
    maxWidth: '95vw',
    maxHeight: '90vh',
    height: 'auto',
    panelClass: 'edit-profile-dialog',
    autoFocus: false,
    restoreFocus: true,
    data: this.user
  });

  dialogRef.afterClosed().subscribe(updatedUser => {
    if (updatedUser) {
      this.user = {
        ...this.user,
        ...updatedUser
      };

      console.log('Profile updated:', this.user);
    }
  });
}
  openItem(section: string, id?: number): void {
    if (section === 'notifications') {
      console.log('Open notifications');
      return;
    }

    console.log('Open:', section, id);
  }
}
