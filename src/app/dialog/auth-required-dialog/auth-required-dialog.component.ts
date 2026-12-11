import { Component, Inject } from '@angular/core';
import { Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-auth-required-dialog',
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  templateUrl: './auth-required-dialog.component.html',
  styleUrl: './auth-required-dialog.component.css'
})
export class AuthRequiredDialogComponent {
  constructor(
    private router: Router,
    private dialogRef: MatDialogRef<AuthRequiredDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  goToLogin(): void {
    this.dialogRef.close();

    this.router.navigate(['/login'], {
      queryParams: {
        returnUrl: this.data?.returnUrl || '/profile'
      }
    });
  }

  goToRegister(): void {
    this.dialogRef.close();
    this.router.navigate(['/register']);
  }
}

