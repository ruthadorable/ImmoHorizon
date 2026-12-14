
import { Bien } from './bien.model';

export interface ReservationVisite {
  idReservation?: number;

  // Associated property
  bien: Bien;

  candidatId?: number;
  agentId?: number;

  // Visit schedule
  dateVisite: string;
  heureDebut: string;
  heureFin: string;

  // Applicant information
  prenom: string;
  nom: string;
  email: string;
  telephone: string;

  // Additional information
  dateEntree?: string;
  occupants?: number;
  enfants?: number;
  animaux?: string;
  revenuSuffisant?: string;
  garant?: string;
  commentaires?: string;

  // Reservation status
  statut?: string;

  // Timestamps
  createdAt?: string;
  updatedAt?: string;

  documents?: any[];
}
