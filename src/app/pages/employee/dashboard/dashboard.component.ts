import { Component, computed, HostListener, inject } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCalendar } from '@angular/material/datepicker';
import { MatIcon } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatListModule} from '@angular/material/list';
import { SidenavComponent } from '../shared/sidenav/sidenav.component';
import { TopToolbarComponent } from '../shared/top-toolbar/top-toolbar.component';
import { MatMenuModule } from '@angular/material/menu';
import { RouterOutlet } from '@angular/router';
import {MatBadgeModule} from '@angular/material/badge'
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { LoginService } from '../../../services/auth/login/login.service';

@Component({
  selector: 'app-dashboard',
  imports: [MatCardModule,MatIcon,MatButtonModule,MatToolbarModule,RouterOutlet,
    MatSidenavModule, MatListModule,SidenavComponent,MatMenuModule,MatBadgeModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {

badgevisible = false;
isMobile = window.innerWidth <= 768;
drawerOpened = !this.isMobile;
loginService= inject(LoginService);
username = this.loginService.username;
prenom = computed(() => this.loginService.user()?.prenom ?? '');
constructor(
  private breakpointObserver: BreakpointObserver
) {
  this.breakpointObserver
    .observe([Breakpoints.Handset])
    .subscribe(result => {
      this.isMobile = result.matches;
    });
}

  @HostListener('window:resize')
  onResize(): void {
    const mobile = window.innerWidth <= 768;

    if (mobile !== this.isMobile) {
      this.isMobile = mobile;
      this.drawerOpened = !mobile;
    }
  }

  badgevisibility() {
    this.badgevisible = true;
  }
   public getUsername(): string {
    const username = localStorage.getItem('username')+" "+localStorage.getItem('prenom')  ;
    return username ? username : '';
  }
  

}
