import { DocumentDto } from "./document-dto.model";

export interface VisitResponse {
  // Informations du bien
  id: number;
  bienId: number;

  // Informations du demandeur
  nom: string;
  prenom: string;
  email: string;
  telephone: string;

  // Informations de la visite
  dateVisite: string;
  heureVisite: string;

  // Occupants
  nombreOccupants: number | null;

  // Informations complémentaires
  message: string | null;
  statut: string | null;

  // Documents associés
  documents: DocumentDto[] | null;

  // Date de création
  dateCreation: string | null;
}