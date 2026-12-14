import { Component, inject, Inject } from '@angular/core';
import { Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LoginDialogComponent } from '../login-dialog/login-dialog.component';
import { TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-auth-required-dialog',
  imports: [MatButtonModule, MatDialogModule, MatIconModule, TranslateModule],
  templateUrl: './auth-required-dialog.component.html',
  styleUrl: './auth-required-dialog.component.css'
})
export class AuthRequiredDialogComponent {

  private dialog=inject(MatDialog);
  constructor(
    private router: Router,
    private dialogRef: MatDialogRef<AuthRequiredDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  goToLogin(): void {
    this.dialogRef.close();
      this.dialog.open(LoginDialogComponent, {
            width: '600px',
            disableClose: true
          });
  }

  
}

