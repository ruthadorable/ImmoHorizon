import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Conversation } from '../../models/conversation.model';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
   private PATH_OF_API = `${environment.apiUrl}`;
   private http = inject(HttpClient);
   private readonly apiUrl = '/api/messages';

    getMesConversations() {
      return this.http.get<Conversation[]>(
        `${this.PATH_OF_API}/${this.apiUrl}/mes-conversations`
      );
    }
}
