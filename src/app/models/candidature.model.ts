import { Bien } from "./bien.model";
import { Document } from "./document.model";
export type CandidatureStatus =
  | 'EN_ATTENTE'
  | 'EN_COURS'
  | 'ACCEPTEE'
  | 'REFUSEE'
  | 'ANNULEE';

export interface Candidature {
  id: number;
  statut: CandidatureStatus;
  createdAt: string;
  telephone: string;
  situationProfessionnelle: string;
  revenusMensuels?: number;
  nombreOccupants?: number;
  dateEntreeSouhaitee?: string;
  message?: string;
  bien: Bien | null; // Assuming Bien is another interface defined elsewhere
  documents?: Document[]; // Assuming Document is another interface defined elsewhere
}
