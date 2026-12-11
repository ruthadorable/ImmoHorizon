import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../../../services/user/user.service';
import { User } from '../../../models/user.model';
import { Candidature } from '../../../models/candidature.model';
import { CandidatureService } from '../../../services/candidature/candidature.service';
import { ReservationVisite } from '../../../models/reservation-visite.model';
import { ReservationService } from '../../../services/reservation/reservation.service';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { BienService } from '../../../services/biens/bien.service';
import { Bien } from '../../../models/bien.model';
import { FavoriteService } from '../../../services/favorite/favorite.service';

type ProfileTab = 'saved' | 'visits' | 'candidacies' | 'messages';
@Component({
  selector: 'app-profile',
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})

export class ProfileComponent {
  activeTab: ProfileTab = 'saved';
  searchText = '';
  notificationCount = 3;
  userId?: number;
  route= inject(ActivatedRoute)
  userService=inject(UserService)
  user:User | undefined;
  candidacies: Candidature[] = [];
  isLoadingCandidacies = false;
  candidacyError: string | null = null;
  visits: ReservationVisite[] = [];
  isLoadingVisits = false;
  visitsError: string | null = null;
  biensMap: { [id: number]: any } = {};
  savedProperties: Bien[] = [];
  messageError: string | null = null;
  isLoadingMessages = false
  messgages: any[] = [];
  private reservationService =
    inject(ReservationService);
  private candidatureService = inject(CandidatureService);
  private biensService = inject(BienService);
  private favoriteService = inject(FavoriteService);
  // user = {
  //   name: 'Sarah Martin',
  //   email: 'sarah.martin@email.com',
  //   role: 'Client',
  //   location: 'Brussels, Belgium',
  //   memberSince: 'Jan 2024',
  //   description:
  //     "Passionate about real estate, I'm always looking for new opportunities to find my next home or investment user.",
  //   avatar:
  //     'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=85'
  // };

  ngOnInit(){
  
    const storedUser = localStorage.getItem('user');
    this.loadVisits();
    this.loadCandidacies();

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const userId = user.idUser;

        console.log('User ID:', userId);

        if (userId != null) {
              this.userService.getUserById(userId, user).subscribe( (data)=>{
              this.user=data;
              console.log(data);
              this.user.location='Brussels, Belgium',
              this.user.memberSince= 'Jan 2024',
              this.user.description=
                "Passionate about real estate, I'm always looking for new opportunities to find my next home or investment user.",
              this.user.avatar='https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=85'
              console.log(data);
          })
        }
      } catch (error) {
        console.error('Could not parse stored user:', error);
      }
    }
 
  }
  
  properties = [
    {
      id: 1,
      title: 'Golden Leaf Residence',
      price: 750000,
      address: '1012 Oak Avenue',
      city: 'Manchester, M11 1AE, United Kingdom',
      beds: 3,
      baths: 2,
      area: 900,
      purpose: 'FOR SALE',
      saved: true,
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85'
    },
    {
      id: 2,
      title: 'Oakview Residence',
      price: 600000,
      address: '4567 Lavender Way',
      city: 'Sydney, NSW 2000, Australia',
      beds: 3,
      baths: 2,
      area: 900,
      purpose: 'FOR RENT',
      saved: true,
      image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85'
    },
    {
      id: 3,
      title: 'Golden Leaf Residence',
      price: 780000,
      address: '3456 Cedar Lane',
      city: 'Toronto, ON M4B 1B3, Canada',
      beds: 3,
      baths: 2,
      area: 900,
      purpose: 'FOR SALE',
      saved: true,
      image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85'
    },
    {
      id: 4,
      title: 'Skygarden Living',
      price: 860000,
      address: '2345 Birch Road',
      city: 'Berlin, 10115, Germany',
      beds: 3,
      baths: 2,
      area: 900,
      purpose: 'FOR RENT',
      saved: true,
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85'
    }
  ];

  // visits = [
  //   {
  //     id: 1, title: 'Oakview Residence',
  //     date: '12 Apr 2025 · 10:30 AM',
  //     address: '4567 Lavender Way, Sydney',
  //     status: 'Confirmed', image: this.properties[1].image
  //   },
  //   {
  //     id: 2, title: 'Golden Leaf Residence',
  //     date: '15 Apr 2025 · 02:00 PM',
  //     address: '1012 Oak Avenue, Manchester',
  //     status: 'Pending', image: this.properties[2].image
  //   },
  //   {
  //     id: 3, title: 'Skygarden Living',
  //     date: '20 Apr 2025 · 11:00 AM',
  //     address: '2345 Birch Road, Berlin',
  //     status: 'Confirmed', image: this.properties[3].image
  //   }
  // ];

  // candidacies = [
  //   {
  //     id: 1, title: 'Villa De Luna',
  //     address: 'Chicago, IL, 60601, USA',
  //     date: 'Submitted on 08 Apr 2025',
  //     status: 'Under review', image: this.properties[0].image
  //   },
  //   {
  //     id: 2, title: 'Solaris Towers',
  //     address: 'New Orleans, LA, 70112, USA',
  //     date: 'Submitted on 02 Apr 2025',
  //     status: 'Accepted', image: this.properties[1].image
  //   },
  //   {
  //     id: 3, title: 'Skygarden Living',
  //     address: 'Berlin, 10115, Germany',
  //     date: 'Submitted on 28 Mar 2025',
  //     status: 'Rejected', image: this.properties[3].image
  //   }
  // ];

  messages = [
    {
      id: 1, name: 'Emma Wilson', time: '10:24 AM',
      preview: 'Hi Sarah, the user is still available...',
      unread: 2,
      avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 2, name: 'Lucas Bernard', time: 'Yesterday',
      preview: "Thanks for your interest! I'll send you...",
      unread: 1,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 3, name: 'Sophie Martin', time: 'Apr 8',
      preview: 'Could you please provide more details...',
      unread: 0,
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 4, name: 'Daniel Garcia', time: 'Apr 6',
      preview: 'The visit is confirmed for tomorrow...',
      unread: 0,
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 5, name: 'Admin', time: 'Apr 2',
      preview: 'Welcome to ImmoHorizon! If you have...',
      unread: 0,
      avatar: ''
    }
  ];

  get filteredProperties() {
    const query = this.searchText.trim().toLowerCase();

    return this.properties.filter(user =>
      user.saved &&
      (!query ||
        `${user.title} ${user.address} ${user.city}`
          .toLowerCase().includes(query))
    );
  }
loadVisits(): void {
  this.reservationService.getMesVisites().subscribe({
  next: (visites) => {
    this.visits = visites;
  },
  error: (error) => {
    console.error('Erreur lors du chargement des visites', error);
  }
});


  // this.reservationService.getMesVisites().pipe(
  //   switchMap((visites: any[]) => {
  //     if (!visites || visites.length === 0) {
  //       return of([]);
  //     }

  //     // Retrieve each property using its bienId
  //     return forkJoin(
  //       visites.map(visit =>
  //         this.biensService.getPropertyById(visit.bienId).pipe(
  //           map(bien => ({
  //             ...visit,
  //             bien
  //           })),
  //           catchError(error => {
  //             console.error(
  //               `Error loading property ${visit.bienId}:`,
  //               error
  //             );
  //             return of(visit);
  //           })
  //         )
  //       )
  //     );
  //   })
  // ).subscribe({
  //   next: (visites: any[]) => {
  //     this.visits = visites;

  //     // Build a map for easy access in the template
  //     this.biensMap = {};

  //     visites.forEach(visit => {
  //       if (visit.bien && visit.bienId) {
  //         this.biensMap[visit.bienId] = visit.bien;
  //       }
  //     });
  //   },
  //   error: error => {
  //     console.error('Error loading visits:', error);
  //   }
  // });
}

loadCandidacies(): void {

  this.isLoadingCandidacies = true;
  this.candidacyError = null;

  this.candidatureService.getMyCandidatures().subscribe({

    next: (data) => {
      this.candidacies = data;
      this.isLoadingCandidacies = false;
    },

    error: (error) => {
      console.error('Error loading candidacies:', error);

      this.candidacyError =
        'Unable to load your applications. Please try again later.';

      this.isLoadingCandidacies = false;
    }

  });
}
getBienImage(bienId: number): string {
  const bien = this.biensMap[bienId];

  if (!bien || !bien.images || bien.images.length === 0) {
    return 'assets/images/property-placeholder.jpg';
  }

  const image = bien.images[0];

  // If images contains objects with a URL property
  if (typeof image === 'object') {
    return image.url || 'assets/images/property-placeholder.jpg';
  }

  // If images contains URLs directly
  return image;
}

getBienAdress(bienId: number): string {
  const bien = this.biensMap[bienId];

  if (!bien) {
    return 'Adresse indisponible';
  }

  return [
    bien.rue,
    bien.numero,
    bien.commune
  ].filter(Boolean).join(', ');
}


  selectTab(tab: ProfileTab): void {
    this.activeTab = tab;
  }

  toggleSaved(user: (typeof this.properties)[number]): void {
    user.saved = !user.saved;
  }

  editProfile(): void {
    // Open your edit-profile dialog or navigate to your edit route.
  }

  openItem(section: string, id?: number): void {
    // Connect to Angular Router or your detail/message dialog.
    console.log('Open:', section, id);
  }

  loadSavedProperties(): void {
  this.favoriteService.getFavorites().pipe(
    switchMap(ids => {
      if (!ids.length) {
        return of([]);
      }

      return forkJoin(
        ids.map(id =>
          this.biensService.getPropertyById(id).pipe(
            catchError(() => of(null))
          )
        )
      );
    }),
    map(properties => properties.filter(
      (property): property is Bien => property !== null
    ))
  ).subscribe({
    next: properties => {
      this.savedProperties = properties;
    },
    error: error => {
      console.error('Error loading saved properties:', error);
    }
  });
}

removeFavorite(bien: Bien): void {

  if (bien.idBien == null) {
    return;
  }

  this.favoriteService.removeFavorite(bien.idBien)
    .subscribe({
      next: () => {
        this.savedProperties = this.savedProperties.filter(
          p => p.idBien !== bien.idBien
        );
      },
      error: (error) => {
        console.error('Error removing favorite:', error);
      }
    });
}

}