export interface Document {
  id: number;
  nomFichier: string;
  typeDocument: string;
  candidatureId: number; // Assuming each document is associated with a specific application
}