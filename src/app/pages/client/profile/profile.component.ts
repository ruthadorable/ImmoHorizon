
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { UserService } from '../../../services/user/user.service';
import { User } from '../../../models/user.model';

import { Candidature } from '../../../models/candidature.model';
import { CandidatureService } from '../../../services/candidature/candidature.service';

import { ReservationVisite } from '../../../models/reservation-visite.model';
import { ReservationService } from '../../../services/reservation/reservation.service';

import { BienService } from '../../../services/biens/bien.service';
import { Bien } from '../../../models/bien.model';

import { FavoriteService } from '../../../services/favorite/favorite.service';

import {
  catchError,
  forkJoin,
  map,
  of,
  switchMap
} from 'rxjs';
import { VisitResponse } from '../../../models/visit-response.model';
import { TranslateModule} from '@ngx-translate/core';

type ProfileTab = 'saved' | 'visits' | 'candidacies' | 'messages';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  private userService = inject(UserService);
  private reservationService = inject(ReservationService);
  private candidatureService = inject(CandidatureService);
  private biensService = inject(BienService);
  private favoriteService = inject(FavoriteService);

  // Profile
  activeTab: ProfileTab = 'saved';
  searchText = '';
  notificationCount = 3;

  user?: User;

  // Visits
  visits: VisitResponse[] = [];
  loadingVisits = false;
  visitsError = false;

  // Properties associated with visits
  biensMap: { [id: number]: Bien } = {};

  // Candidacies
  candidacies: Candidature[] = [];
  isLoadingCandidacies = false;
  candidacyError: string | null = null;

  // Saved properties
  savedProperties: Bien[] = [];

  // Messages
  isLoadingMessages = false;
  messageError: string | null = null;

  messages = [
    {
      id: 1,
      name: 'Emma Wilson',
      time: '10:24 AM',
      preview: 'Hi Sarah, the property is still available...',
      unread: 2,
      avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 2,
      name: 'Lucas Bernard',
      time: 'Yesterday',
      preview: "Thanks for your interest! I'll send you...",
      unread: 1,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 3,
      name: 'Sophie Martin',
      time: 'Apr 8',
      preview: 'Could you please provide more details...',
      unread: 0,
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 4,
      name: 'Daniel Garcia',
      time: 'Apr 6',
      preview: 'The visit is confirmed for tomorrow...',
      unread: 0,
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: 5,
      name: 'Admin',
      time: 'Apr 2',
      preview: 'Welcome to ImmoHorizon!',
      unread: 0,
      avatar: ''
    }
  ];

  // Demo properties used by the search filter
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

  // Initialize component
  ngOnInit(): void {
    this.loadUser();
    this.loadMesVisites();
    this.loadCandidacies();
    this.loadSavedProperties();
  }

  // Load authenticated user
  private loadUser(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const userId = parsedUser.idUser;

      if (userId == null) {
        return;
      }

      this.userService.getUserById(userId, parsedUser).subscribe({
        next: (data) => {
          this.user = {
            ...data,
            location: 'Brussels, Belgium',
            memberSince: 'Jan 2024',
            description: "Passionate about real estate.",
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=85'
          };

          console.log('Profile loaded:', this.user);
        },
        error: (error) => {
          console.error('Error loading profile:', error);
        }
      });

    } catch (error) {
      console.error('Could not parse stored user:', error);
    }
  }

loadMesVisites(): void {
  this.loadingVisits = true;
  this.visitsError = false;

  this.reservationService.getMesVisites().subscribe({
    next: (data: VisitResponse[]) => {
      console.log('MES VISITES - API RESPONSE:', data);

      this.visits = data ?? [];
      this.biensMap = {};

      // Retrieve the property associated with each visit
      this.visits.forEach(visit => {
        if (visit.bienId) {
          this.biensService.getPropertyById(visit.bienId).subscribe({
            next: (bien) => {
              if (bien) {
                this.biensMap[visit.bienId] = bien;
              }
            },
            error: (error) => {
              console.error(
                `Error loading property ${visit.bienId}:`,
                error
              );
            }
          });
        }
      });

      console.log('VISITS LOADED:', this.visits);

      this.loadingVisits = false;
    },
    error: (error) => {
      console.error('ERROR LOADING VISITS:', error);

      this.visits = [];
      this.biensMap = {};
      this.visitsError = true;
      this.loadingVisits = false;
    }
  });
}

  // Load user's candidacies
  loadCandidacies(): void {

    this.isLoadingCandidacies = true;
    this.candidacyError = null;

    this.candidatureService.getMyCandidatures().subscribe({

      next: (data) => {
        this.candidacies = data ?? [];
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

  // Load user's saved properties
  loadSavedProperties(): void {

    this.favoriteService.getFavorites().pipe(

      switchMap(ids => {

        if (!ids || ids.length === 0) {
          return of([]);
        }

        return forkJoin(
          ids.map(id =>
            this.biensService.getPropertyById(id).pipe(
              catchError(error => {
                console.error(`Error loading favorite ${id}:`, error);
                return of(null);
              })
            )
          )
        );
      }),

      map(properties =>
        properties.filter(
          (property): property is Bien => property !== null
        )
      )

    ).subscribe({

      next: (properties) => {
        this.savedProperties = properties;
        console.log('Saved properties:', properties);
      },

      error: (error) => {
        console.error('Error loading saved properties:', error);
      }
    });
  }

 
getBienImage(bienId: number): string {

  const bien = this.biensMap[bienId];

  if (!bien?.images?.length) {
    return 'assets/images/property-placeholder.jpg';
  }

  const image: any = bien.images[0];

  return typeof image === 'object'
    ? image.url || 'assets/images/property-placeholder.jpg'
    : image;
}

getBienAdress(bienId: number): string {

  const bien = this.biensMap[bienId];

  if (!bien) {
    return 'Address unavailable';
  }

  return [
    bien.rue,
    bien.numero,
    bien.commune
  ].filter(Boolean).join(', ');
}

  // Search saved properties
  get filteredProperties() {

    const query = this.searchText.trim().toLowerCase();

    return this.properties.filter(property =>
      property.saved &&
      (!query ||
        `${property.title} ${property.address} ${property.city}`
          .toLowerCase().includes(query))
    );
  }

  // Select profile tab
  selectTab(tab: ProfileTab): void {
    this.activeTab = tab;
  }

  // Toggle demo favorite
  toggleSaved(property: (typeof this.properties)[number]): void {
    property.saved = !property.saved;
  }

  // Edit profile
  editProfile(): void {
    // Open your edit-profile dialog or navigate to your edit route.
  }

  // Open item
  openItem(section: string, id?: number): void {
    console.log('Open:', section, id);
  }

  // Remove favorite
  removeFavorite(bien: Bien): void {

    if (bien.idBien == null) {
      return;
    }

    this.favoriteService.removeFavorite(bien.idBien).subscribe({

      next: () => {
        this.savedProperties = this.savedProperties.filter(
          property => property.idBien !== bien.idBien
        );
      },

      error: (error) => {
        console.error('Error removing favorite:', error);
      }
    });
  }
}
