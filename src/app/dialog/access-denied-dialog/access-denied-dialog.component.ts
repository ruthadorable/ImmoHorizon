import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-access-denied-dialog',
  imports: [MatIconModule,MatButtonModule,TranslateModule],
  templateUrl: './access-denied-dialog.component.html',
  styleUrl: './access-denied-dialog.component.css'
})
export class AccessDeniedDialogComponent {

}
